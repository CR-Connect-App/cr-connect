import { Vibration, Platform } from 'react-native';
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

    // Android & iOS Native Vibration
    switch (type) {
      case 'light':
        Vibration.vibrate(12);
        break;
      case 'medium':
        Vibration.vibrate(25);
        break;
      case 'heavy':
        Vibration.vibrate(45);
        break;
      case 'success':
        Vibration.vibrate([0, 15, 50, 25]);
        break;
      case 'warning':
        Vibration.vibrate([0, 25, 40, 25]);
        break;
      case 'error':
        Vibration.vibrate([0, 35, 60, 45]);
        break;
      default:
        Vibration.vibrate(15);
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
