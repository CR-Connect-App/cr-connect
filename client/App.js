import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { colors, typography, spacing } from "./src/theme";
import { getFontSize, useResponsiveLayout } from "./src/utils/responsive";
import {
  NavigationContainer,
  useNavigation,
  useRoute,
  useNavigationState,
  createNavigationContainerRef,
  getFocusedRouteNameFromRoute,
} from "@react-navigation/native";
import {
  createStackNavigator,
  TransitionPresets,
} from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// Screens
import LoginScreen from "./src/screens/auth/LoginScreen";
import ChangePasswordScreen from "./src/screens/auth/ChangePasswordScreen";
import SuperAdminDashboard from "./src/screens/admin/SuperAdminDashboard";
import DashboardScreen from "./src/screens/dashboard/DashboardScreen";
import CommunicationScreen from "./src/screens/chat/CommunicationScreen";
import NotesListScreen from "./src/screens/notes/NotesListScreen";
import AnnouncementsScreen from "./src/screens/announcements/AnnouncementsScreen";
import { ErrorBoundary } from "./src/components/ErrorBoundary";
import ProfileScreen from "./src/screens/profile/ProfileScreen";
import AssignmentsScreen from "./src/screens/assignments/AssignmentsScreen";
import PollsScreen from "./src/screens/polls/PollsScreen";
import EventsScreen from "./src/screens/events/EventsScreen";
import QueriesScreen from "./src/screens/queries/QueriesScreen";
import ComplaintsScreen from "./src/screens/complaints/ComplaintsScreen";
import LostFoundScreen from "./src/screens/lostfound/LostFoundScreen";
import ResourcesScreen from "./src/screens/resources/ResourcesScreen";

import * as Notifications from "expo-notifications";
import Header from "./src/components/Header";
import NotificationsModal from "./src/components/NotificationsModal";
import api from "./src/services/api";
import { triggerHaptic } from "./src/services/haptics";
import {
  setupNotificationChannel,
  setActiveScreen,
  dismissAllDeliveredNotifications,
} from "./src/services/notifications";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
export const navigationRef = createNavigationContainerRef();

const MainLayout = ({ route }) => {
  const { user, role, isSuperAdmin, isAdmin } = useAuth();
  const { colors } = useTheme();
  const isSuper = isSuperAdmin || isAdmin || role === "superadmin";
  const { isTabletOrLarger } = useResponsiveLayout();
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navigation = useNavigation();

  // Use React Navigation state to determine current tab
  const routeName =
    getFocusedRouteNameFromRoute(route) ?? (isSuper ? "admin" : "dashboard");

  // Optimistic UI state for instant tab highlighting
  const [currentTab, setCurrentTab] = useState(routeName);

  useEffect(() => {
    if (routeName) {
      setCurrentTab(routeName);
    }
  }, [routeName]);

  useEffect(() => {
    setActiveScreen(currentTab);
  }, [currentTab]);

  const fetchUnreadCount = async () => {
    if (isSuper) return;
    try {
      const res = await api.get("/notifications");
      if (res.data.success) {
        setUnreadCount(
          res.data.unreadCount ||
            (res.data.notifications || []).filter((n) => !n.isRead).length,
        );
      }
    } catch (e) {}
  };

  useEffect(() => {
    setupNotificationChannel();
    dismissAllDeliveredNotifications();

    const notifSubscription = Notifications.addNotificationReceivedListener(
      () => {
        fetchUnreadCount();
      },
    );

    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        dismissAllDeliveredNotifications();
        const data = response?.notification?.request?.content?.data;
        if (data?.type === "chat" || data?.channelType) {
          navigation.navigate("chat");
        } else if (data?.type === "note" || data?.noteId) {
          navigation.navigate("notes");
        } else if (
          data?.type === "announcement" ||
          data?.type === "emergency"
        ) {
          navigation.navigate("announcements");
        } else if (data?.type === "query" || data?.queryId) {
          navigation.navigate("queries");
        } else if (data?.type === "poll") {
          navigation.navigate("polls");
        } else if (data?.type === "assignment") {
          navigation.navigate("assignments");
        }
      });

    return () => {
      notifSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!isSuper) {
      fetchUnreadCount();
      const timer = setInterval(fetchUnreadCount, 15000);
      return () => clearInterval(timer);
    }
  }, [isSuper]);

  const tabs = isSuper
    ? [
        { id: "admin", label: "Hierarchy", icon: "layers" },
        { id: "announcements", label: "Notices", icon: "bell" },
        { id: "analytics", label: "Stats", icon: "bar-chart-2" },
        { id: "profile", label: "Admin", icon: "shield" },
      ]
    : [
        { id: "dashboard", label: "Home", icon: "home" },
        { id: "chat", label: "Chat", icon: "message-circle" },
        { id: "notes", label: "Notes", icon: "file-text" },
        { id: "announcements", label: "Notices", icon: "bell" },
        { id: "profile", label: "Profile", icon: "user" },
      ];

  const handleSelectTab = (tabId) => {
    setCurrentTab(tabId); // Instantly highlight
    navigation.navigate("Main", { screen: tabId });
  };

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          flexDirection: isTabletOrLarger ? "row" : "column",
        },
      ]}
    >
      {isTabletOrLarger && (
        <MinimalSideNavBar
          tabs={tabs}
          currentScreen={currentTab}
          onSelectTab={handleSelectTab}
        />
      )}

      <View style={{ flex: 1, height: "100%" }}>
        <Header
          unreadCount={unreadCount}
          onNotificationPress={() => {
            triggerHaptic("light");
            setShowNotificationsModal(true);
          }}
        />

        <View style={styles.mainContent}>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarStyle: { display: "none" }, // Hide default tab bar
              animation: "fade", // Mimic instantaneous but smooth transition
            }}
            initialRouteName={isSuper ? "admin" : "dashboard"}
          >
            {isSuper ? (
              <>
                <Tab.Screen name="admin">
                  {() => <SuperAdminDashboard defaultTab="hierarchy" />}
                </Tab.Screen>
                <Tab.Screen name="announcements">
                  {() => <SuperAdminDashboard defaultTab="announcements" />}
                </Tab.Screen>
                <Tab.Screen name="analytics">
                  {() => <SuperAdminDashboard defaultTab="overview" />}
                </Tab.Screen>
                <Tab.Screen name="profile" component={ProfileScreen} />
              </>
            ) : (
              <>
                <Tab.Screen name="dashboard" component={DashboardScreen} />
                <Tab.Screen name="chat" component={CommunicationScreen} />
                <Tab.Screen name="notes" component={NotesListScreen} />
                <Tab.Screen
                  name="announcements"
                  component={AnnouncementsScreen}
                />
                <Tab.Screen name="profile" component={ProfileScreen} />
              </>
            )}
          </Tab.Navigator>
        </View>

        {!isTabletOrLarger && (
          <MinimalBottomNavBar
            tabs={tabs}
            currentScreen={currentTab}
            onSelectTab={handleSelectTab}
          />
        )}
      </View>

      <NotificationsModal
        visible={showNotificationsModal}
        onClose={() => {
          setShowNotificationsModal(false);
          fetchUnreadCount();
        }}
        onNavigate={(screen) => navigation.navigate(screen)}
      />
    </View>
  );
};

// Sub-screen header wrapper
const SubScreenWrapper = ({ title, children }) => {
  const navigation = useNavigation();
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1 }}>
      <View
        style={[
          styles.subHeader,
          {
            borderBottomColor: colors.border,
            backgroundColor: colors.backgroundSecondary,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            triggerHaptic("light");
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate("dashboard");
            }
          }}
        >
          <Feather name="arrow-left" size={20} color={colors.textPrimary} />
          <Text style={[styles.backText, { color: colors.textPrimary }]}>
            Back
          </Text>
        </TouchableOpacity>
        <Text style={[styles.subHeaderTitle, { color: colors.textPrimary }]}>
          {title}
        </Text>
        <View style={{ width: 60 }} />
      </View>
      {children}
    </View>
  );
};

const MainNavigator = () => {
  const { user, loading, isAuthenticated } = useAuth();
  const { colors } = useTheme();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          // Preserve the default transition animations (slide from right, swipe back)
          gestureEnabled: true,
          ...TransitionPresets.SlideFromRightIOS,
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : user?.isFirstLogin ? (
          <Stack.Screen
            name="ChangePassword"
            component={ChangePasswordScreen}
            options={{ gestureEnabled: false }} // Prevent back gesture during mandatory change
          />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainLayout} />
            <Stack.Screen name="assignments">
              {() => (
                <SubScreenWrapper title="Assignments & Tasks">
                  <AssignmentsScreen />
                </SubScreenWrapper>
              )}
            </Stack.Screen>
            <Stack.Screen name="polls">
              {() => (
                <SubScreenWrapper title="Class Polls">
                  <PollsScreen />
                </SubScreenWrapper>
              )}
            </Stack.Screen>
            <Stack.Screen name="events">
              {() => (
                <SubScreenWrapper title="Events & Workshops">
                  <EventsScreen />
                </SubScreenWrapper>
              )}
            </Stack.Screen>
            <Stack.Screen name="queries">
              {() => (
                <SubScreenWrapper title="Representative Desk">
                  <QueriesScreen />
                </SubScreenWrapper>
              )}
            </Stack.Screen>
            <Stack.Screen name="complaints">
              {() => (
                <SubScreenWrapper title="Confidential Grievances">
                  <ComplaintsScreen />
                </SubScreenWrapper>
              )}
            </Stack.Screen>
            <Stack.Screen name="lostfound">
              {() => (
                <SubScreenWrapper title="Lost & Found Hub">
                  <LostFoundScreen />
                </SubScreenWrapper>
              )}
            </Stack.Screen>
            <Stack.Screen name="resources">
              {() => (
                <SubScreenWrapper title="Academic Resources">
                  <ResourcesScreen />
                </SubScreenWrapper>
              )}
            </Stack.Screen>
            {/* If there's a PrivateChat screen later, it would go here */}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const MinimalSideNavBar = ({ tabs, currentScreen, onSelectTab }) => {
  const { fontScale } = useWindowDimensions();
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.sideNavContainer,
        { backgroundColor: colors.surface, borderRightColor: colors.border },
      ]}
    >
      <View
        style={[styles.sideNavHeader, { borderBottomColor: colors.border }]}
      >
        <Feather name="box" size={32} color={colors.primary} />
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingVertical: 12 }}
      >
        {tabs.map((tab) => {
          const isActive = currentScreen === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.sideTab,
                isActive && { backgroundColor: colors.primaryLight },
              ]}
              onPress={() => {
                if (currentScreen !== tab.id) triggerHaptic("light");
                onSelectTab(tab.id);
              }}
              activeOpacity={0.75}
              accessibilityRole="button"
            >
              <View style={styles.sideIconContainer}>
                <Feather
                  name={tab.icon}
                  size={20}
                  color={isActive ? colors.primary : colors.textMuted}
                />
              </View>
              <Text
                style={[
                  styles.sideTabLabel,
                  {
                    color: isActive ? colors.primary : colors.textMuted,
                    fontWeight: isActive
                      ? typography.fontWeights.bold
                      : typography.fontWeights.medium,
                    fontSize: getFontSize(13, fontScale),
                  },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const MinimalBottomNavBar = ({ tabs, currentScreen, onSelectTab }) => {
  const { fontScale } = useWindowDimensions();
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.bottomNavContainer,
        { backgroundColor: colors.surface, borderTopColor: colors.border },
      ]}
    >
      <View style={styles.bottomNavRow}>
        {tabs.map((tab) => {
          const isActive = currentScreen === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.bottomTab}
              onPress={() => {
                if (currentScreen !== tab.id) triggerHaptic("light");
                onSelectTab(tab.id);
              }}
              activeOpacity={0.75}
              accessibilityRole="button"
            >
              <View style={styles.iconContainer}>
                <Feather
                  name={tab.icon}
                  size={22}
                  color={isActive ? colors.primary : colors.textMuted}
                />
              </View>
              <Text
                style={[
                  styles.bottomTabLabel,
                  {
                    color: isActive ? colors.primary : colors.textMuted,
                    fontWeight: isActive
                      ? typography.fontWeights.semibold
                      : typography.fontWeights.medium,
                    fontSize: getFontSize(11, fontScale),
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
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.backgroundSecondary}
      />
      <MainNavigator />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    height: "100%",
    width: "100%",
    ...(Platform.OS === "web" ? { minHeight: "100vh" } : {}),
  },
  root: {
    flex: 1,
    height: "100%",
    width: "100%",
    ...(Platform.OS === "web" ? { minHeight: "100vh" } : {}),
  },
  mainContent: {
    flex: 1,
    height: "100%",
  },
  bottomNavContainer: {
    height: 72,
    borderTopWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === "ios" ? 24 : spacing.sm,
    width: "100%",
    alignSelf: "center",
  },
  bottomNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    flex: 1,
  },
  bottomTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  bottomTabLabel: {
    textAlign: "center",
  },
  subHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 4,
  },
  subHeaderTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  sideNavContainer: {
    width: 200,
    borderRightWidth: 1,
    height: "100%",
  },
  sideNavHeader: {
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  sideTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 4,
    marginHorizontal: 12,
    borderRadius: 8,
  },
  sideIconContainer: {
    marginRight: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sideTabLabel: {
    flex: 1,
  },
});
