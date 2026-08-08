import { Platform, Linking, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

let currentActiveScreen = null;

/**
 * Update the currently active screen in the app
 * @param {string} screenName
 */
export const setActiveScreen = (screenName) => {
  currentActiveScreen = screenName;
};

export const getActiveScreen = () => currentActiveScreen;

/**
 * Dismiss all delivered notifications from the status bar / tray
 */
export const dismissAllDeliveredNotifications = async () => {
  try {
    if (Platform.OS !== 'web') {
      await Notifications.dismissAllNotificationsAsync();
      await Notifications.setBadgeCountAsync(0);
    }
  } catch (e) {
    // Non-blocking
  }
};

// Set dynamic foreground presentation behavior
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification?.request?.content?.data;
    const isChat = data?.type === 'chat' || !!data?.channelType || data?.screen === 'chat';

    // 1. If currently inside the chat screen, do not show any notification/sound for chat messages
    if (currentActiveScreen === 'chat' && isChat) {
      return {
        shouldShowAlert: false,
        shouldPlaySound: false,
        shouldSetBadge: false,
      };
    }

    // 2. On all other screens, display notification
    return {
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    };
  },
});

/**
 * Configure high-priority Android notification channel
 */
export const setupNotificationChannel = async () => {
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'CR Connect Updates',
        description: 'Instant notices, chat messages and academic notes from CR/LR',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#5A4BDA',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });
    } catch (e) {
      console.warn('Could not setup Android notification channel:', e.message);
    }
  }
};

/**
 * Request notification permissions and register FCM/Expo device token with backend
 * @param {boolean} [showSettingsPrompt=true] - Whether to prompt to open Settings if blocked
 */
export const registerForPushNotifications = async (showSettingsPrompt = false) => {
  let token = null;

  if (Platform.OS === 'web') {
    return { granted: false, token: null, error: 'Web platform' };
  }

  try {
    // 1. Ensure notification channel exists on Android
    await setupNotificationChannel();

    // 2. Check existing permission status
    const { status: existingStatus, canAskAgain } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // 3. If not granted, request permission from system dialog
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    // 4. If still not granted
    if (finalStatus !== 'granted') {
      if (showSettingsPrompt && !canAskAgain) {
        Alert.alert(
          'Notifications are Blocked',
          'Please enable notifications in your phone Settings so you do not miss critical class announcements, notes, or messages.',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => {
                if (Platform.OS === 'android') {
                  Linking.openSettings();
                } else {
                  Linking.openURL('app-settings:');
                }
              },
            },
          ]
        );
      }
      return { granted: false, canAskAgain, token: null };
    }

    // 5. Retrieve device Push / FCM Token
    try {
      const deviceTokenData = await Notifications.getDevicePushTokenAsync().catch(() => null);
      if (deviceTokenData?.data) {
        token = deviceTokenData.data;
      }

      if (!token) {
        const pushTokenData = await Notifications.getExpoPushTokenAsync({
          projectId: 'd46e614f-4c53-433f-a2b2-d666d8908b5e',
        }).catch(() => null);
        token = pushTokenData?.data;
      }
    } catch (tokenErr) {
      console.warn('Could not fetch push token:', tokenErr.message);
    }

    // 6. Save token to AsyncStorage and sync with backend
    if (token) {
      await AsyncStorage.setItem('cr_connect_fcm_token', token);

      let effectiveUserId = null;
      try {
        const storedUser = await AsyncStorage.getItem('cr_connect_user');
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          effectiveUserId = parsed._id || parsed.id;
        }
      } catch (e) { }

      // Register with CR Connect backend across auth & notification endpoints
      try {
        await Promise.allSettled([
          api.post('/auth/register-token', { userId: effectiveUserId, fcmToken: token }),
          api.post('/notifications/fcm-token', { fcmToken: token }),
        ]);
        console.log('✅ Push Token successfully registered with server');
      } catch (apiErr) {
        console.warn('Could not sync push token with server:', apiErr.message);
      }
    }

    return { granted: true, token };
  } catch (err) {
    console.error('Error during push notification registration:', err);
    return { granted: false, error: err.message };
  }
};

/**
 * Remove push token from backend on logout
 * @param {string} [userId]
 */
export const unregisterPushNotifications = async (userId = null) => {
  try {
    const token = await AsyncStorage.getItem('cr_connect_fcm_token');
    let effectiveUserId = userId;

    if (!effectiveUserId) {
      try {
        const storedUser = await AsyncStorage.getItem('cr_connect_user');
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          effectiveUserId = parsed._id || parsed.id;
        }
      } catch (e) { }
    }

    if (token) {
      await Promise.allSettled([
        api.post('/auth/remove-token', { userId: effectiveUserId, fcmToken: token }),
        api.delete('/notifications/fcm-token', { data: { fcmToken: token } }),
      ]);
      await AsyncStorage.removeItem('cr_connect_fcm_token');
      console.log('✅ Push Token successfully unregistered from server');
    }
  } catch (e) {
    console.warn('Error unregistering push token:', e.message);
  }
};

/**
 * Listen for background / runtime token refresh events and sync new token to backend
 */
export const initPushTokenRefreshListener = () => {
  try {
    const subscription = Notifications.addPushTokenListener(async (tokenData) => {
      const newToken = typeof tokenData === 'string' ? tokenData : tokenData?.data;
      if (newToken && typeof newToken === 'string') {
        console.log('🔄 Push token refreshed by system:', newToken);
        await AsyncStorage.setItem('cr_connect_fcm_token', newToken);

        let effectiveUserId = null;
        try {
          const storedUser = await AsyncStorage.getItem('cr_connect_user');
          if (storedUser) {
            const parsed = JSON.parse(storedUser);
            effectiveUserId = parsed._id || parsed.id;
          }
        } catch (e) { }

        try {
          await Promise.allSettled([
            api.post('/auth/register-token', { userId: effectiveUserId, fcmToken: newToken }),
            api.post('/notifications/fcm-token', { fcmToken: newToken }),
          ]);
          console.log('✅ Refreshed token successfully updated with backend');
        } catch (err) {
          console.warn('Could not sync refreshed token with backend:', err.message);
        }
      }
    });
    return subscription;
  } catch (err) {
    console.warn('Could not attach push token refresh listener:', err.message);
    return null;
  }
};

const NotificationService = {
  setupNotificationChannel,
  registerForPushNotifications,
  unregisterPushNotifications,
  initPushTokenRefreshListener,
};

export default NotificationService;
