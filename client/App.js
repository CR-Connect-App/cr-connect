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
import NotesListScreen from './src/screens/notes/NotesListScreen';
import AnnouncementsScreen from './src/screens/announcements/AnnouncementsScreen';
import QueriesScreen from './src/screens/queries/QueriesScreen';
import AssignmentsScreen from './src/screens/assignments/AssignmentsScreen';
import PollsScreen from './src/screens/polls/PollsScreen';
import EventsScreen from './src/screens/events/EventsScreen';
import LostFoundScreen from './src/screens/lostfound/LostFoundScreen';
import ComplaintsScreen from './src/screens/complaints/ComplaintsScreen';
import ResourcesScreen from './src/screens/resources/ResourcesScreen';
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
      case 'notes':
        return <NotesListScreen />;
      case 'announcements':
        return <AnnouncementsScreen />;
      case 'queries':
        return <QueriesScreen />;
      case 'assignments':
        return <AssignmentsScreen />;
      case 'polls':
        return <PollsScreen />;
      case 'events':
        return <EventsScreen />;
      case 'lostfound':
        return <LostFoundScreen />;
      case 'complaints':
        return <ComplaintsScreen />;
      case 'resources':
        return <ResourcesScreen />;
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
        { id: 'notes', label: 'Notes', icon: 'document-text-outline', iconActive: 'document-text' },
        { id: 'announcements', label: 'Notices', icon: 'notifications-outline', iconActive: 'notifications' },
        { id: 'queries', label: 'Q&A', icon: 'chatbubbles-outline', iconActive: 'chatbubbles' },
        { id: 'assignments', label: 'Tasks', icon: 'create-outline', iconActive: 'create' },
        { id: 'polls', label: 'Polls', icon: 'bar-chart-outline', iconActive: 'bar-chart' },
        { id: 'events', label: 'Events', icon: 'calendar-outline', iconActive: 'calendar' },
        { id: 'lostfound', label: 'Lost', icon: 'search-outline', iconActive: 'search' },
        { id: 'complaints', label: 'Box', icon: 'shield-outline', iconActive: 'shield' },
        { id: 'resources', label: 'Library', icon: 'library-outline', iconActive: 'library' },
        { id: 'profile', label: 'ID', icon: 'person-outline', iconActive: 'person' },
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

      {/* Persistent Bottom Nav Bar */}
      <View style={styles.bottomNavContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bottomNavScroll}
        >
          {tabs.map((tab) => {
            const isActive = currentScreen === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.bottomTab, isActive && styles.bottomTabActive]}
                onPress={() => setCurrentScreen(tab.id)}
              >
                <Ionicons
                  name={isActive ? tab.iconActive : tab.icon}
                  size={20}
                  color={isActive ? colors.crSecondary : colors.textSecondary}
                />
                <Text style={[styles.bottomTabLabel, isActive && styles.bottomTabLabelActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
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
    backgroundColor: colors.cardSolid,
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  bottomNavScroll: {
    alignItems: 'center',
    gap: 4,
  },
  bottomTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    minWidth: 60,
  },
  bottomTabActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  bottomTabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 2,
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
