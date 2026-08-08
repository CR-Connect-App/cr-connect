import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import {
  registerForPushNotifications,
  unregisterPushNotifications,
  initPushTokenRefreshListener,
} from '../services/notifications';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserFromStorage();
    const tokenSub = initPushTokenRefreshListener();
    return () => {
      if (tokenSub && typeof tokenSub.remove === 'function') {
        tokenSub.remove();
      }
    };
  }, []);

  const loadUserFromStorage = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('cr_connect_token');
      const storedUser = await AsyncStorage.getItem('cr_connect_user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setRole(parsed.role);
        // Prompt for push notification permissions & sync device token on app launch
        registerForPushNotifications(false).catch((err) =>
          console.warn('Push registration on startup:', err.message)
        );
      }
    } catch (e) {
      console.error('Failed to load auth from storage:', e);
    } finally {
      setLoading(false);
    }
  };

  // Student / CR / LR Login
  const login = async (rollNo, password) => {
    try {
      const res = await api.post('/auth/login', { rollNo, password });
      if (res.data.success) {
        const { token: newToken, user: newUser } = res.data;
        await AsyncStorage.setItem('cr_connect_token', newToken);
        await AsyncStorage.setItem('cr_connect_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        setRole(newUser.role);

        // Prompt user for notification permission immediately after login
        registerForPushNotifications(true).catch((err) =>
          console.warn('Push registration on login:', err.message)
        );

        return { success: true, user: newUser };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed. Please check credentials.',
      };
    }
  };

  // Super Admin Login
  const adminLogin = async (username, password) => {
    try {
      const res = await api.post('/auth/admin/login', { username, password });
      if (res.data.success) {
        const newToken = res.data.token;
        const adminData = res.data.admin || res.data.user || { role: 'superadmin', username };
        await AsyncStorage.setItem('cr_connect_token', newToken);
        await AsyncStorage.setItem('cr_connect_user', JSON.stringify(adminData));
        setToken(newToken);
        setUser(adminData);
        setRole('superadmin');

        registerForPushNotifications(false).catch((err) =>
          console.warn('Push registration on admin login:', err.message)
        );

        return { success: true, admin: adminData };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Admin login failed.',
      };
    }
  };

  // Change Password
  const changePassword = async (oldPassword, newPassword) => {
    try {
      const res = await api.post('/auth/change-password', { oldPassword, newPassword });
      if (res.data.success) {
        const updatedUser = res.data.user || { ...user, isFirstLogin: false };
        setUser(updatedUser);
        await AsyncStorage.setItem('cr_connect_user', JSON.stringify(updatedUser));
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update password',
      };
    }
  };

  // Logout
  const logout = async () => {
    try {
      const currentUserId = user?._id || user?.id;
      await unregisterPushNotifications(currentUserId);
      await AsyncStorage.removeItem('cr_connect_token');
      await AsyncStorage.removeItem('cr_connect_user');
      await AsyncStorage.removeItem('cr_connect_fcm_token');
      setToken(null);
      setUser(null);
      setRole(null);
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        loading,
        login,
        adminLogin,
        changePassword,
        logout,
        isAuthenticated: !!token,
        isCR: role === 'cr',
        isLR: role === 'lr',
        isAdmin: role === 'superadmin',
        isSuperAdmin: role === 'superadmin',
        isStudent: role === 'student',
        isCRorLR: role === 'cr' || role === 'lr',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
