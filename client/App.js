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
import { AssignmentsScreen } from './src/screens/assignments/AssignmentsScreen';
import { PollsScreen } from './src/screens/polls/PollsScreen';
import { EventsScreen } from './src/screens/events/EventsScreen';
import { QueriesScreen } from './src/screens/queries/QueriesScreen';
import { ComplaintsScreen } from './src/screens/complaints/ComplaintsScreen';
import { LostFoundScreen } from './src/screens/lostfound/LostFoundScreen';
import { ResourcesScreen } from './src/screens/resources/ResourcesScreen';

import * as Notifications from 'expo-notifications';
import Header from './src/components/Header';
import NotificationsModal from './src/components/NotificationsModal';
import api from './src/services/api';
import { triggerHaptic } from './src/services/haptics';
import {
  setupNotificationChannel,
  setActiveScreen,
  dismissAllDeliveredNotifications,
} from './src/services/notifications';

const MainNavigator = () => {
  const { user, role, loading, isAuthenticated, isSuperAdmin, isAdmin, isCR, isLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const isSuper = isSuperAdmin || isAdmin || role === 'superadmin';
  const [currentScreen, setCurrentScreen] = useState(isSuper ? 'admin' : 'dashboard');
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Sync active screen to notification service
  useEffect(() => {
    setActiveScreen(currentScreen);
  }, [currentScreen]);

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
    setupNotificationChannel();
    dismissAllDeliveredNotifications();

    // Listen for incoming notifications when app is in foreground
    const notifSubscription = Notifications.addNotificationReceivedListener(() => {
      fetchUnreadCount();
    });

    // Listen for user tapping a push notification from system tray
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      dismissAllDeliveredNotifications();
      const data = response?.notification?.request?.content?.data;
      if (data?.type === 'chat' || data?.channelType) {
        setCurrentScreen('chat');
      } else if (data?.type === 'note' || data?.noteId) {
        setCurrentScreen('notes');
      } else if (data?.type === 'announcement' || data?.type === 'emergency') {
        setCurrentScreen('announcements');
      } else if (data?.type === 'query' || data?.queryId) {
        setCurrentScreen('queries');
      } else if (data?.type === 'poll') {
        setCurrentScreen('polls');
      } else if (data?.type === 'assignment') {
        setCurrentScreen('assignments');
      }
    });

    return () => {
      notifSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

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
        onCancel={() => setShowPasswordChangeModal(false)}
      />
    );
  }

  // Back Header for Sub-screens (Assignments, Polls, Events, Queries, Complaints, LostFound, Resources)
  const renderSubScreenHeader = (title) => (
    <View style={[styles.subHeader, { borderBottomColor: colors.border, backgroundColor: colors.backgroundSecondary }]}>
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => {
          triggerHaptic('light');
          setCurrentScreen('dashboard');
        }}
      >
        <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        <Text style={[styles.backText, { color: colors.textPrimary }]}>Back</Text>
      </TouchableOpacity>
      <Text style={[styles.subHeaderTitle, { color: colors.textPrimary }]}>{title}</Text>
      <View style={{ width: 60 }} />
    </View>
  );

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
      case 'assignments':
        return (
          <View style={{ flex: 1 }}>
            {renderSubScreenHeader('Assignments & Tasks')}
            <AssignmentsScreen />
          </View>
        );
      case 'polls':
        return (
          <View style={{ flex: 1 }}>
            {renderSubScreenHeader('Class Polls')}
            <PollsScreen />
          </View>
        );
      case 'events':
        return (
          <View style={{ flex: 1 }}>
            {renderSubScreenHeader('Events & Workshops')}
            <EventsScreen />
          </View>
        );
      case 'queries':
        return (
          <View style={{ flex: 1 }}>
            {renderSubScreenHeader('Representative Desk')}
            <QueriesScreen />
          </View>
        );
      case 'complaints':
        return (
          <View style={{ flex: 1 }}>
            {renderSubScreenHeader('Confidential Grievances')}
            <ComplaintsScreen />
          </View>
        );
      case 'lostfound':
        return (
          <View style={{ flex: 1 }}>
            {renderSubScreenHeader('Lost & Found Hub')}
            <LostFoundScreen />
          </View>
        );
      case 'resources':
        return (
          <View style={{ flex: 1 }}>
            {renderSubScreenHeader('Academic Resources')}
            <ResourcesScreen />
          </View>
        );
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
                      inputRange: tabs.length > 1 ? tabs.map((_, i) => i) : [0, 1],
                      outputRange: tabs.length > 1 ? tabs.map((_, i) => i * tabWidth) : [0, tabWidth || 1],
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
  const { colors, isDarkMode } = useTheme();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.backgroundSecondary}
      />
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
    paddingBottom: Platform.OS === 'ios' ? 28 : Platform.OS === 'android' ? 14 : 10,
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
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  subHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});
