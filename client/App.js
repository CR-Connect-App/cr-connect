import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
  ActivityIndicator,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

// Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import ChangePasswordScreen from './src/screens/auth/ChangePasswordScreen';
import SuperAdminDashboard from './src/screens/admin/SuperAdminDashboard';
import DashboardScreen from './src/screens/dashboard/DashboardScreen';
import CommunicationScreen from './src/screens/chat/CommunicationScreen';
import NotesListScreen from './src/screens/notes/NotesListScreen';
import AnnouncementsScreen from './src/screens/announcements/AnnouncementsScreen';
import ProfileScreen from './src/screens/profile/ProfileScreen';

// Components
import Header from './src/components/Header';
import NotificationsModal from './src/components/NotificationsModal';
import api from './src/services/api';
import { triggerHaptic } from './src/services/haptics';

const MainNavigator = () => {
  const { user, role, loading, isAuthenticated, isSuperAdmin, isAdmin, isCR, isLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const isSuper = isSuperAdmin || isAdmin || role === 'superadmin';
  const [currentScreen, setCurrentScreen] = useState(isSuper ? 'admin' : 'dashboard');
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    if (!isAuthenticated || isSuper) return;
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setUnreadCount(res.data.unreadCount || (res.data.notifications || []).filter((n) => !n.isRead).length);
      }
    } catch (e) {
      // Non-blocking background unread count fetch
    }
  };

  useEffect(() => {
    if (isSuper) {
      setCurrentScreen('admin');
    }
  }, [isSuper]);

  useEffect(() => {
    if (isAuthenticated && !isSuper) {
      fetchUnreadCount();
      const timer = setInterval(fetchUnreadCount, 15000);
      return () => clearInterval(timer);
    }
  }, [isAuthenticated, isSuper]);

  // If loading auth state -> Show spinner
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // If not logged in -> Show Login
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // If first time login -> Enforce Password Change
  if (user?.isFirstLogin || showPasswordChangeModal) {
    return (
      <ChangePasswordScreen
        onComplete={() => {
          setShowPasswordChangeModal(false);
          setCurrentScreen(isSuper ? 'admin' : 'dashboard');
        }}
      />
    );
  }

  // Render current screen content
  const renderScreenContent = () => {
    if (isSuper) {
      switch (currentScreen) {
        case 'admin':
          return <SuperAdminDashboard defaultTab="hierarchy" />;
        case 'announcements':
          return <SuperAdminDashboard defaultTab="announcements" />;
        case 'analytics':
          return <SuperAdminDashboard defaultTab="overview" />;
        case 'profile':
          return <ProfileScreen onChangePassword={() => setShowPasswordChangeModal(true)} />;
        default:
          return <SuperAdminDashboard defaultTab="hierarchy" />;
      }
    }

    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen onNavigate={(screen) => setCurrentScreen(screen)} />;
      case 'chat':
        return <CommunicationScreen />;
      case 'notes':
        return <NotesListScreen />;
      case 'announcements':
        return <AnnouncementsScreen />;
      case 'profile':
        return <ProfileScreen onChangePassword={() => setShowPasswordChangeModal(true)} />;
      default:
        return <DashboardScreen onNavigate={(screen) => setCurrentScreen(screen)} />;
    }
  };

  const tabs = isSuper
    ? [
        { id: 'admin', label: 'Hierarchy & Classes', icon: 'git-network-outline', iconActive: 'git-network' },
        { id: 'announcements', label: 'Announcements', icon: 'megaphone-outline', iconActive: 'megaphone' },
        { id: 'analytics', label: 'Analytics & Stats', icon: 'bar-chart-outline', iconActive: 'bar-chart' },
        { id: 'profile', label: 'Admin Identity', icon: 'shield-checkmark-outline', iconActive: 'shield-checkmark' },
      ]
    : [
        { id: 'dashboard', label: 'Home', icon: 'home-outline', iconActive: 'home' },
        { id: 'chat', label: 'Chat', icon: 'chatbubbles-outline', iconActive: 'chatbubbles' },
        { id: 'notes', label: 'Notes', icon: 'document-text-outline', iconActive: 'document-text' },
        { id: 'announcements', label: 'Notices', icon: 'megaphone-outline', iconActive: 'megaphone' },
        { id: 'profile', label: 'Profile', icon: 'person-outline', iconActive: 'person' },
      ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.backgroundSecondary}
      />

      {/* Top Main App Header */}
      <Header
        unreadCount={unreadCount}
        onNotificationPress={() => {
          triggerHaptic('light');
          setShowNotificationsModal(true);
        }}
      />

      {/* Active Screen View */}
      <View style={styles.mainContent}>{renderScreenContent()}</View>

      {/* Persistent Animated Sliding Bottom Nav Bar */}
      <SlidingBottomNavBar
        tabs={tabs}
        currentScreen={currentScreen}
        onSelectTab={(tabId) => setCurrentScreen(tabId)}
        colors={colors}
        isDarkMode={isDarkMode}
      />

      {/* In-App Notifications Drawer Modal */}
      <NotificationsModal
        visible={showNotificationsModal}
        onClose={() => {
          setShowNotificationsModal(false);
          fetchUnreadCount();
        }}
        onNavigate={(screen) => setCurrentScreen(screen)}
      />
    </View>
  );
};

const SlidingBottomNavBar = ({ tabs, currentScreen, onSelectTab, colors, isDarkMode }) => {
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.id === currentScreen));
  const slideAnim = useRef(new Animated.Value(activeIndex)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: activeIndex,
      friction: 8,
      tension: 60,
      useNativeDriver: true,
    }).start();
  }, [activeIndex]);

  const numTabs = tabs.length;
  const tabWidth = tabBarWidth > 0 ? tabBarWidth / numTabs : 0;
  const pillMargin = 4;
  const pillWidth = Math.max(0, tabWidth - pillMargin * 2);

  return (
    <View
      style={[
        styles.bottomNavContainer,
        {
          backgroundColor: colors.cardSolid || colors.backgroundSecondary,
          borderColor: colors.border,
          shadowColor: colors.shadowColor || '#0F172A',
        },
      ]}
    >
      <View
        style={styles.bottomNavRow}
        onLayout={(e) => setTabBarWidth(e.nativeEvent.layout.width)}
      >
        {/* Animated Sliding Highlight Pill */}
        {tabBarWidth > 0 && numTabs > 0 && (
          <Animated.View
            style={[
              styles.slidingPill,
              {
                width: pillWidth,
                left: pillMargin,
                backgroundColor: isDarkMode
                  ? 'rgba(123, 111, 240, 0.22)'
                  : 'rgba(90, 75, 218, 0.12)',
                borderColor: isDarkMode
                  ? 'rgba(152, 142, 247, 0.4)'
                  : 'rgba(90, 75, 218, 0.25)',
                transform: [
                  {
                    translateX: slideAnim.interpolate({
                      inputRange: tabs.map((_, i) => i),
                      outputRange: tabs.map((_, i) => i * tabWidth),
                    }),
                  },
                ],
              },
            ]}
          />
        )}

        {/* Individual Tab Items */}
        {tabs.map((tab) => {
          const isActive = currentScreen === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.bottomTab}
              onPress={() => {
                if (currentScreen !== tab.id) {
                  triggerHaptic('light');
                }
                onSelectTab(tab.id);
              }}
              activeOpacity={0.75}
            >
              <View
                style={[
                  styles.iconContainer,
                  isActive && styles.iconContainerActive,
                ]}
              >
                <Ionicons
                  name={isActive ? tab.iconActive : tab.icon}
                  size={23}
                  color={isActive ? colors.primary : colors.textSecondary}
                />
              </View>
              <Text
                style={[
                  styles.bottomTabLabel,
                  {
                    color: isActive ? colors.primary : colors.textSecondary,
                    fontWeight: isActive ? '800' : '600',
                  },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppSafeAreaWrapper />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const AppSafeAreaWrapper = () => {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <MainNavigator />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    height: '100%',
    width: '100%',
    ...(Platform.OS === 'web' ? { minHeight: '100vh' } : {}),
  },
  root: {
    flex: 1,
    height: '100%',
    width: '100%',
    ...(Platform.OS === 'web' ? { minHeight: '100vh' } : {}),
  },
  mainContent: {
    flex: 1,
    height: '100%',
  },
  bottomNavContainer: {
    borderTopWidth: 1,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 22 : 8,
    paddingHorizontal: 8,
    elevation: 10,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    position: 'relative',
    height: 54,
  },
  slidingPill: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    borderRadius: 24,
    borderWidth: 1.2,
    zIndex: 1,
  },
  bottomTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    zIndex: 2,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    transform: [{ scale: 1.0 }],
  },
  iconContainerActive: {
    transform: [{ scale: 1.12 }],
  },
  bottomTabLabel: {
    fontSize: 10.5,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
