import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { colors } from './src/theme/colors';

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

const MainNavigator = () => {
  const { user, role, loading, isAuthenticated, isSuperAdmin, isAdmin, isCR, isLR } = useAuth();
  const isSuper = isSuperAdmin || isAdmin || role === 'superadmin';
  const [currentScreen, setCurrentScreen] = useState(isSuper ? 'admin' : 'dashboard');
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

  useEffect(() => {
    if (isSuper) {
      setCurrentScreen('admin');
    }
  }, [isSuper]);

  // If loading auth state -> Show spinner
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.crSecondary} />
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
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Top Main App Header */}
      <Header
        onNotificationPress={() => setShowNotificationsModal(true)}
      />

      {/* Active Screen View */}
      <View style={styles.mainContent}>{renderScreenContent()}</View>

      {/* Persistent Centered Bottom Nav Bar */}
      <View style={styles.bottomNavContainer}>
        <View style={styles.bottomNavRow}>
          {tabs.map((tab) => {
            const isActive = currentScreen === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.bottomTab, isActive && styles.bottomTabActive]}
                onPress={() => setCurrentScreen(tab.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
                  <Ionicons
                    name={isActive ? tab.iconActive : tab.icon}
                    size={22}
                    color={isActive ? colors.crSecondary : colors.textSecondary}
                  />
                </View>
                <Text
                  style={[styles.bottomTabLabel, isActive && styles.bottomTabLabelActive]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* In-App Notifications Drawer Modal */}
      <NotificationsModal
        visible={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        onNavigate={(screen) => setCurrentScreen(screen)}
      />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <AuthProvider>
          <MainNavigator />
        </AuthProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  mainContent: {
    flex: 1,
  },
  bottomNavContainer: {
    backgroundColor: '#0B0F19',
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 18 : 8,
    paddingHorizontal: 8,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
  },
  bottomTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    marginHorizontal: 2,
    borderRadius: 12,
  },
  bottomTabActive: {
    backgroundColor: 'transparent',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  iconContainerActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
  bottomTabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  bottomTabLabelActive: {
    color: colors.crSecondary,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  roleModalContent: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  roleModalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
});
