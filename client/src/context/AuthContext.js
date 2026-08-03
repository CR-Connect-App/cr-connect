import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserFromStorage();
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

  // 1-Click Demo Login Switcher
  const quickDemoLogin = async (targetRole) => {
    setLoading(true);
    try {
      if (targetRole === 'admin') {
        return await adminLogin('admin', 'admin123');
      } else if (targetRole === 'cr') {
        return await login('22COMP101', 'password123');
      } else if (targetRole === 'lr') {
        return await login('22COMP102', 'password123');
      } else if (targetRole === 'student') {
        return await login('22COMP104', 'password123');
      } else if (targetRole === 'newStudent') {
        return await login('22COMP103', '10/01/2005');
      }
    } finally {
      setLoading(false);
    }
  };

  // Change Password
  const changePassword = async (oldPassword, newPassword) => {
    try {
      const res = await api.post('/auth/change-password', { oldPassword, newPassword });
      if (res.data.success) {
        if (res.data.user) {
          setUser(res.data.user);
          await AsyncStorage.setItem('cr_connect_user', JSON.stringify(res.data.user));
        }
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
      await AsyncStorage.removeItem('cr_connect_token');
      await AsyncStorage.removeItem('cr_connect_user');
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
        quickDemoLogin,
        changePassword,
        logout,
        isAuthenticated: !!token,
        isCR: role === 'cr',
        isLR: role === 'lr',
        isAdmin: role === 'superadmin',
        isStudent: role === 'student',
        isCRorLR: role === 'cr' || role === 'lr',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
