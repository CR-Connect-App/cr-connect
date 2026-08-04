import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, typography, spacing } from '../theme/colors';
import { setHapticsEnabled as setGlobalHaptics, triggerHaptic } from '../services/haptics';

const ThemeContext = createContext();

const THEME_STORAGE_KEY = '@cr_connect_theme_mode';
const HAPTICS_STORAGE_KEY = '@cr_connect_haptics_pref';

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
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
        setIsDarkMode(savedTheme === 'dark');
      }
      const savedNotifs = await AsyncStorage.getItem('@cr_connect_notifs_pref');
      if (savedNotifs !== null) {
        setNotificationsEnabled(savedNotifs === 'true');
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

  const toggleDarkMode = async () => {
    try {
      const nextMode = !isDarkMode;
      setIsDarkMode(nextMode);
      triggerHaptic('medium');
      await AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode ? 'dark' : 'light');
    } catch (err) {
      console.warn('Error saving theme preference', err);
    }
  };

  const setDarkMode = async (value) => {
    try {
      setIsDarkMode(value);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, value ? 'dark' : 'light');
    } catch (err) {
      console.warn('Error setting theme', err);
    }
  };

  const toggleNotifications = async () => {
    try {
      const next = !notificationsEnabled;
      setNotificationsEnabled(next);
      triggerHaptic('light');
      await AsyncStorage.setItem('@cr_connect_notifs_pref', next ? 'true' : 'false');
    } catch (err) {
      console.warn('Error saving notif preference', err);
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
        theme: isDarkMode ? 'dark' : 'light',
        colors: currentColors,
        typography,
        spacing,
        toggleDarkMode,
        setDarkMode,
        notificationsEnabled,
        toggleNotifications,
        soundEnabled,
        toggleSound,
        hapticsEnabled,
        toggleHaptics,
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
    // Fallback if rendered outside ThemeProvider
    return {
      isDarkMode: false,
      theme: 'light',
      colors: lightColors,
      typography,
      spacing,
      toggleDarkMode: () => {},
      setDarkMode: () => {},
      notificationsEnabled: true,
      toggleNotifications: () => {},
      soundEnabled: true,
      toggleSound: () => {},
      hapticsEnabled: true,
      toggleHaptics: () => {},
    };
  }
  return context;
};

export default ThemeContext;
