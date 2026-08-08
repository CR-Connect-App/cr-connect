import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, typography, spacing } from '../theme/colors';
import { setHapticsEnabled as setGlobalHaptics, triggerHaptic } from '../services/haptics';
import { registerForPushNotifications } from '../services/notifications';

const ThemeContext = createContext();

const THEME_STORAGE_KEY = '@cr_connect_theme_choice';
const HAPTICS_STORAGE_KEY = '@cr_connect_haptics_pref';
const PUSH_NOTIFS_KEY = '@cr_connect_push_notifs_pref';
const IN_APP_NOTIFS_KEY = '@cr_connect_in_app_notifs_pref';
const TYPING_INDICATOR_KEY = '@cr_connect_typing_indicator_pref';
const READ_RECEIPTS_KEY = '@cr_connect_read_receipts_pref';
const FONT_SIZE_KEY = '@cr_connect_font_size_pref';

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState('system'); // 'light' | 'dark' | 'system'
  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(true);
  const [inAppNotificationsEnabled, setInAppNotificationsEnabled] = useState(true);
  const [typingIndicatorEnabled, setTypingIndicatorEnabled] = useState(true);
  const [readReceiptsEnabled, setReadReceiptsEnabled] = useState(true);
  const [fontSize, setFontSizeState] = useState('normal'); // 'normal' | 'large' | 'xlarge'
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsState] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSavedPreferences();
  }, []);

  const loadSavedPreferences = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme !== null) {
        setThemeModeState(savedTheme);
      }
      const savedPushNotifs = await AsyncStorage.getItem(PUSH_NOTIFS_KEY);
      if (savedPushNotifs !== null) {
        setPushNotificationsEnabled(savedPushNotifs === 'true');
      }
      const savedInAppNotifs = await AsyncStorage.getItem(IN_APP_NOTIFS_KEY);
      if (savedInAppNotifs !== null) {
        setInAppNotificationsEnabled(savedInAppNotifs === 'true');
      }
      const savedTyping = await AsyncStorage.getItem(TYPING_INDICATOR_KEY);
      if (savedTyping !== null) {
        setTypingIndicatorEnabled(savedTyping === 'true');
      }
      const savedReceipts = await AsyncStorage.getItem(READ_RECEIPTS_KEY);
      if (savedReceipts !== null) {
        setReadReceiptsEnabled(savedReceipts === 'true');
      }
      const savedFontSize = await AsyncStorage.getItem(FONT_SIZE_KEY);
      if (savedFontSize !== null) {
        setFontSizeState(savedFontSize);
      }
      const savedHaptics = await AsyncStorage.getItem(HAPTICS_STORAGE_KEY);
      if (savedHaptics !== null) {
        const enabled = savedHaptics === 'true';
        setHapticsState(enabled);
        setGlobalHaptics(enabled);
      }
    } catch (err) {
      console.warn('Error loading theme preferences', err);
    } finally {
      setLoading(false);
    }
  };

  const isDarkMode =
    themeMode === 'system' ? systemColorScheme === 'dark' : themeMode === 'dark';

  const setThemeMode = async (mode) => {
    try {
      setThemeModeState(mode);
      triggerHaptic('medium');
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (err) {
      console.warn('Error saving theme preference', err);
    }
  };

  const toggleDarkMode = async () => {
    const nextMode = isDarkMode ? 'light' : 'dark';
    await setThemeMode(nextMode);
  };

  const togglePushNotifications = async () => {
    try {
      const next = !pushNotificationsEnabled;
      setPushNotificationsEnabled(next);
      triggerHaptic('light');
      await AsyncStorage.setItem(PUSH_NOTIFS_KEY, next ? 'true' : 'false');
      if (next) {
        registerForPushNotifications(true).catch((err) =>
          console.warn('Push registration on toggle:', err.message)
        );
      }
    } catch (err) {
      console.warn('Error saving push notifs preference', err);
    }
  };

  const toggleInAppNotifications = async () => {
    try {
      const next = !inAppNotificationsEnabled;
      setInAppNotificationsEnabled(next);
      triggerHaptic('light');
      await AsyncStorage.setItem(IN_APP_NOTIFS_KEY, next ? 'true' : 'false');
    } catch (err) {
      console.warn('Error saving in-app notifs preference', err);
    }
  };

  const toggleTypingIndicator = async () => {
    try {
      const next = !typingIndicatorEnabled;
      setTypingIndicatorEnabled(next);
      triggerHaptic('light');
      await AsyncStorage.setItem(TYPING_INDICATOR_KEY, next ? 'true' : 'false');
    } catch (err) {
      console.warn('Error saving typing indicator preference', err);
    }
  };

  const toggleReadReceipts = async () => {
    try {
      const next = !readReceiptsEnabled;
      setReadReceiptsEnabled(next);
      triggerHaptic('light');
      await AsyncStorage.setItem(READ_RECEIPTS_KEY, next ? 'true' : 'false');
    } catch (err) {
      console.warn('Error saving read receipts preference', err);
    }
  };

  const setFontSize = async (size) => {
    try {
      setFontSizeState(size);
      triggerHaptic('light');
      await AsyncStorage.setItem(FONT_SIZE_KEY, size);
    } catch (err) {
      console.warn('Error saving font size preference', err);
    }
  };

  const toggleHaptics = async () => {
    try {
      const next = !hapticsEnabled;
      setHapticsState(next);
      await setGlobalHaptics(next);
      if (next) {
        triggerHaptic('success');
      }
    } catch (err) {
      console.warn('Error toggling haptics', err);
    }
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => !prev);
    triggerHaptic('light');
  };

  const currentColors = isDarkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        themeMode,
        setThemeMode,
        theme: isDarkMode ? 'dark' : 'light',
        colors: currentColors,
        typography,
        spacing,
        toggleDarkMode,
        pushNotificationsEnabled,
        togglePushNotifications,
        inAppNotificationsEnabled,
        toggleInAppNotifications,
        typingIndicatorEnabled,
        toggleTypingIndicator,
        readReceiptsEnabled,
        toggleReadReceipts,
        fontSize,
        setFontSize,
        soundEnabled,
        toggleSound,
        hapticsEnabled,
        toggleHaptics,
        notificationsEnabled: pushNotificationsEnabled,
        toggleNotifications: togglePushNotifications,
        loading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      isDarkMode: false,
      themeMode: 'system',
      setThemeMode: () => {},
      theme: 'light',
      colors: lightColors,
      typography,
      spacing,
      toggleDarkMode: () => {},
      pushNotificationsEnabled: true,
      togglePushNotifications: () => {},
      inAppNotificationsEnabled: true,
      toggleInAppNotifications: () => {},
      typingIndicatorEnabled: true,
      toggleTypingIndicator: () => {},
      readReceiptsEnabled: true,
      toggleReadReceipts: () => {},
      fontSize: 'normal',
      setFontSize: () => {},
      soundEnabled: true,
      toggleSound: () => {},
      hapticsEnabled: true,
      toggleHaptics: () => {},
      notificationsEnabled: true,
      toggleNotifications: () => {},
    };
  }
  return context;
};

export default ThemeContext;
