import { Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HAPTICS_PREF_KEY = '@cr_connect_haptics_pref';
let isHapticsGloballyEnabled = true;

// Load initial preference
AsyncStorage.getItem(HAPTICS_PREF_KEY).then((val) => {
  if (val !== null) {
    isHapticsGloballyEnabled = val === 'true';
  }
}).catch(() => {});

/**
 * Set haptics enabled/disabled state in memory and storage
 */
export const setHapticsEnabled = async (enabled) => {
  isHapticsGloballyEnabled = enabled;
  try {
    await AsyncStorage.setItem(HAPTICS_PREF_KEY, enabled ? 'true' : 'false');
  } catch (e) {
    // Non-blocking
  }
};

export const getHapticsEnabled = () => isHapticsGloballyEnabled;

/**
 * Trigger subtle tactile haptic feedback
 * @param {'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error'} type
 */
export const triggerHaptic = (type = 'light') => {
  if (!isHapticsGloballyEnabled) return;

  try {
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        if (type === 'light') navigator.vibrate(10);
        else if (type === 'medium') navigator.vibrate(20);
        else if (type === 'heavy') navigator.vibrate(40);
        else if (type === 'success') navigator.vibrate([15, 30, 20]);
        else if (type === 'error') navigator.vibrate([30, 50, 40]);
      }
      return;
    }

    // Android & iOS Native Vibration using expo-haptics
    switch (type) {
      case 'light':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case 'selection':
        Haptics.selectionAsync();
        break;
      default:
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch (e) {
    // Graceful fallback on devices without vibration hardware
  }
};

export default {
  triggerHaptic,
  setHapticsEnabled,
  getHapticsEnabled,
};
