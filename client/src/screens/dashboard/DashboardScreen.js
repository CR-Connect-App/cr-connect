import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import api from "../../services/api";
import { registerForPushNotifications } from "../../services/notifications";
import RoleBadge from "../../components/RoleBadge";
import SurfaceCard from "../../components/SurfaceCard";
import Screen from "../../components/Screen";
import { useResponsiveLayout } from "../../utils/responsive";
import SkeletonLoader from "../../components/SkeletonLoader";
import OfflineState from "../../components/OfflineState";
import { useNetInfo } from "@react-native-community/netinfo";

export const DashboardScreen = ({ navigation, onNavigate }) => {
  const { user, role, isCR, isLR, isStudent, isCRorLR } = useAuth();
  const { colors } = useTheme();
  const netInfo = useNetInfo();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [polls, setPolls] = useState([]);
  const [events, setEvents] = useState([]);
  const [notesCount, setNotesCount] = useState(0);
  const [recentNotes, setRecentNotes] = useState([]);
  const [queriesCount, setQueriesCount] = useState(0);
  const [notifsGranted, setNotifsGranted] = useState(true);
  const { isTabletOrLarger } = useResponsiveLayout();

  const checkNotificationPermission = async () => {
    if (Platform.OS === "web") return;
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setNotifsGranted(status === "granted");
    } catch (e) {}
  };

  const handleEnableNotifications = async () => {
    const res = await registerForPushNotifications(true);
    if (res.granted) {
      setNotifsGranted(true);
    }
  };

  const fetchData = async () => {
    try {
      const [annRes, assignRes, pollRes, eventRes, notesRes, queriesRes] =
        await Promise.all([
          api.get("/announcements").catch(() => ({ data: { success: false } })),
          api.get("/assignments").catch(() => ({ data: { success: false } })),
          api.get("/polls").catch(() => ({ data: { success: false } })),
          api.get("/events").catch(() => ({ data: { success: false } })),
          api.get("/notes").catch(() => ({ data: { success: false } })),
          api.get("/queries").catch(() => ({ data: { success: false } })),
        ]);

      if (annRes.data?.success)
        setAnnouncements(annRes.data.announcements || []);
      if (assignRes.data?.success)
        setAssignments(assignRes.data.assignments || []);
      if (pollRes.data?.success) setPolls(pollRes.data.polls || []);
      if (eventRes.data?.success) setEvents(eventRes.data.events || []);
      if (notesRes.data?.success) {
        setNotesCount(notesRes.data.notes?.length || notesRes.data.count || 0);
        setRecentNotes(notesRes.data.notes || []);
      }
      if (queriesRes.data?.success)
        setQueriesCount(
          queriesRes.data.queries?.length || queriesRes.data.count || 0,
        );
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    checkNotificationPermission();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
    checkNotificationPermission();
  };

  const nav = (screen) => {
    if (onNavigate) onNavigate(screen);
    else if (navigation) navigation.navigate(screen);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const getUrgency = (date) => {
    const diff = new Date(date).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    if (days < 0) return { text: "Overdue", color: colors.danger };
    if (days === 0) return { text: "Due Today", color: colors.danger };
    if (days === 1) return { text: "Due Tomorrow", color: colors.warning };
    return { text: `Due in ${days} days`, color: colors.textSecondary };
  };

  const emergencyNotice = announcements.find(
    (a) => a.isEmergency || a.isPinned,
  );

  if (loading && !refreshing) {
    return (
      <Screen backgroundColor={colors.background}>
        <View style={styles.container}>
          <View style={styles.content}>
            {/* Hero Skeleton */}
            <SkeletonLoader width="100%" height={120} borderRadius={12} style={{ marginBottom: 16 }} />
            
            {/* Division Overview Skeleton */}
            <SkeletonLoader width="100%" height={24} borderRadius={4} style={{ marginBottom: 12 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 }}>
              <SkeletonLoader width="31%" height={100} borderRadius={12} />
              <SkeletonLoader width="31%" height={100} borderRadius={12} />
              <SkeletonLoader width="31%" height={100} borderRadius={12} />
            </View>

            {/* List Skeleton */}
            <SkeletonLoader width="40%" height={24} borderRadius={4} style={{ marginBottom: 16 }} />
            <SkeletonLoader width="100%" height={80} borderRadius={12} style={{ marginBottom: 12 }} />
            <SkeletonLoader width="100%" height={80} borderRadius={12} style={{ marginBottom: 12 }} />
            <SkeletonLoader width="100%" height={80} borderRadius={12} />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor={colors.background}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Push Notification Enable Banner */}
        {!notifsGranted && Platform.OS !== "web" && (
          <TouchableOpacity
            style={[
              styles.notifPromptBanner,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            activeOpacity={0.8}
            onPress={handleEnableNotifications}
          >
            <Feather
              name="bell"
              size={20}
              color={colors.primary}
              style={{ marginRight: 12 }}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.notifPromptTitle, { color: colors.textPrimary }]}
              >
                Enable Notifications
              </Text>
              <Text
                style={[styles.notifPromptSub, { color: colors.textSecondary }]}
              >
                Stay updated with class alerts and messages.
              </Text>
            </View>
            <View
              style={[
                styles.notifPromptBtn,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text style={styles.notifPromptBtnText}>Allow</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Main Grid Wrapper for Tablets */}
        <View
          style={{
            flexDirection: isTabletOrLarger ? "row" : "column",
            flexWrap: "wrap",
            marginHorizontal: isTabletOrLarger ? -8 : 0,
          }}
        >
          {/* Welcome Header (Always 100% width) */}
          <View
            style={{
              width: "100%",
              paddingHorizontal: isTabletOrLarger ? 8 : 0,
            }}
          >
            <View style={styles.heroSection}>
              <View
                style={[
                  styles.greetingCard,
                  {
                    backgroundColor:
                      colors.primaryTint || colors.primary + "10",
                    borderLeftColor: colors.primary,
                  },
                ]}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.greetingSub, { color: colors.primary }]}
                    >
                      {getGreeting()},
                    </Text>
                    <Text style={styles.greetingName} numberOfLines={1}>
                      {user?.name?.toUpperCase() || "STUDENT"}
                    </Text>
                    <Text
                      style={[styles.metaText, { color: colors.textSecondary }]}
                    >
                      Roll No: {user?.rollNo || "N/A"} • Sem{" "}
                      {user?.semester || 4}
                    </Text>
                  </View>
                  <RoleBadge role={role} />
                </View>
              </View>

              </View>
            </View>

          {netInfo.isConnected === false ? (
            <OfflineState message="Please check your network connection to view the latest updates and dashboard widgets." />
          ) : (
            <>
          {/* Emergency Notice / Pinned Alert */}
          {emergencyNotice && (
            <View
              style={{
                width: "100%",
                paddingHorizontal: isTabletOrLarger ? 8 : 0,
              }}
            >
              <TouchableOpacity
                style={[
                  styles.alertBanner,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderLeftColor: colors.warning,
                  },
                ]}
                activeOpacity={0.8}
                onPress={() => nav("announcements")}
              >
                <Feather
                  name="alert-triangle"
                  size={18}
                  color={colors.warning}
                  style={{ marginRight: 12 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertTag}>PINNED NOTICE</Text>
                  <Text
                    style={[styles.alertTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {emergencyNotice.title}
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={18}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* Left/Right Column wrappers for tablets */}
          <View
            style={{
              width: isTabletOrLarger ? "50%" : "100%",
              paddingHorizontal: isTabletOrLarger ? 8 : 0,
            }}
          >
            {/* Representative Tools */}
            {isCRorLR && (
              <View style={styles.section}>
                <Text
                  style={[
                    styles.sectionHeader,
                    { color: colors.textSecondary },
                  ]}
                >
                  Representative Tools
                </Text>
                <SurfaceCard style={{ padding: 0 }}>
                  <View style={styles.cardHeader}>
                    <Text
                      style={[styles.cardTitle, { color: colors.textPrimary }]}
                    >
                      Division Overview
                    </Text>
                    <Text
                      style={[styles.cardSubtitle, { color: colors.textMuted }]}
                    >
                      Div {user?.divisionId?.name || "A"}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statsGrid,
                      { borderTopColor: colors.border },
                    ]}
                  >
                    <View style={styles.statBox}>
                      <Text
                        style={[styles.statNum, { color: colors.textPrimary }]}
                      >
                        {announcements.length}
                      </Text>
                      <Text
                        style={[styles.statLabel, { color: colors.textMuted }]}
                      >
                        Notices
                      </Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text
                        style={[styles.statNum, { color: colors.textPrimary }]}
                      >
                        {notesCount}
                      </Text>
                      <Text
                        style={[styles.statLabel, { color: colors.textMuted }]}
                      >
                        Notes
                      </Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text
                        style={[styles.statNum, { color: colors.textPrimary }]}
                      >
                        {assignments.length}
                      </Text>
                      <Text
                        style={[styles.statLabel, { color: colors.textMuted }]}
                      >
                        Tasks
                      </Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text
                        style={[styles.statNum, { color: colors.textPrimary }]}
                      >
                        {polls.length}
                      </Text>
                      <Text
                        style={[styles.statLabel, { color: colors.textMuted }]}
                      >
                        Polls
                      </Text>
                    </View>
                  </View>

                </SurfaceCard>
              </View>
            )}

            {/* LR Exclusive */}
            {(isLR || user?.gender === "female") && (
              <View style={styles.section}>
                <Text
                  style={[
                    styles.sectionHeader,
                    { color: colors.textSecondary },
                  ]}
                >
                  Women's Cell
                </Text>
                <SurfaceCard style={{ padding: 0 }}>
                  <View style={styles.cardHeader}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Feather
                        name="heart"
                        size={16}
                        color={colors.primary}
                        style={{ marginRight: 8 }}
                      />
                      <Text
                        style={[
                          styles.cardTitle,
                          { color: colors.textPrimary },
                        ]}
                      >
                        Confidential Support
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[styles.cardDesc, { color: colors.textSecondary }]}
                  >
                    Submit private suggestions and participate in women's tech
                    initiatives.
                  </Text>
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={[
                        styles.actionBtn,
                        { backgroundColor: colors.primaryTint },
                      ]}
                      onPress={() => nav("queries")}
                    >
                      <Text
                        style={[
                          styles.actionBtnText,
                          { color: colors.primary },
                        ]}
                      >
                        Get Support
                      </Text>
                    </TouchableOpacity>
                  </View>
                </SurfaceCard>
              </View>
            )}
          </View>

          <View
            style={{
              width: isTabletOrLarger ? "50%" : "100%",
              paddingHorizontal: isTabletOrLarger ? 8 : 0,
            }}
          >

            {/* Pending Tasks (Deadlines) */}
            {assignments.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text
                    style={[
                      styles.sectionHeader,
                      { color: colors.textSecondary, marginBottom: 0 },
                    ]}
                  >
                    Pending Tasks
                  </Text>
                  <TouchableOpacity onPress={() => nav("assignments")}>
                    <Text
                      style={[styles.seeAllText, { color: colors.primary }]}
                    >
                      View all
                    </Text>
                  </TouchableOpacity>
                </View>
                {assignments.slice(0, 3).map((item) => {
                  const urgency = getUrgency(item.dueDate);
                  return (
                    <SurfaceCard
                      key={item._id}
                      style={{
                        padding: 14,
                        marginBottom: 8,
                        flexDirection: "row",
                        alignItems: "center",
                        borderLeftWidth: 3,
                        borderLeftColor: urgency.color === colors.danger || urgency.color === colors.warning ? urgency.color : "transparent"
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.listTitle,
                            { color: colors.textPrimary },
                          ]}
                          numberOfLines={1}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[
                            styles.listSub,
                            { color: colors.textSecondary },
                          ]}
                          numberOfLines={1}
                        >
                          {item.subjectId?.name || "Subject"}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                           <Feather name="clock" size={12} color={urgency.color} />
                           <Text
                             style={[styles.listMeta, { color: urgency.color, marginLeft: 4, fontWeight: '600' }]}
                           >
                             {urgency.text}
                           </Text>
                        </View>
                        <Text style={[styles.listMeta, { color: colors.textMuted }]}>
                          {new Date(item.dueDate).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </Text>
                      </View>
                    </SurfaceCard>
                  );
                })}
              </View>
            )}

            {/* Latest Updates */}
            {announcements.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.sectionHeader, { color: colors.textSecondary, marginBottom: 0 }]}>
                    Latest Updates
                  </Text>
                  <TouchableOpacity onPress={() => nav("announcements")}>
                    <Text style={[styles.seeAllText, { color: colors.primary }]}>View all</Text>
                  </TouchableOpacity>
                </View>
                {announcements.slice(0, 2).map((item) => (
                  <SurfaceCard
                    key={item._id}
                    style={{
                      padding: 14,
                      marginBottom: 8,
                      borderLeftWidth: 3,
                      borderLeftColor: item.isEmergency ? colors.danger : colors.primary
                    }}
                  >
                    <Text style={[styles.listTitle, { color: colors.textPrimary, marginBottom: 4 }]} numberOfLines={1}>{item.title}</Text>
                    <Text style={[styles.listSub, { color: colors.textSecondary }]} numberOfLines={2}>{item.content}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                      <Feather name="calendar" size={12} color={colors.textMuted} />
                      <Text style={[styles.listMeta, { color: colors.textMuted, marginLeft: 4 }]}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </SurfaceCard>
                ))}
              </View>
            )}

            {/* Recent Uploaded Notes */}
            {recentNotes.length > 0 && (
              <View style={styles.section}>
                 <View style={styles.sectionHeaderRow}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary, marginBottom: 0 }]}>
                      Recent Uploaded Notes
                    </Text>
                    <TouchableOpacity onPress={() => nav("notes")}>
                      <Text style={[styles.seeAllText, { color: colors.primary }]}>View all</Text>
                    </TouchableOpacity>
                 </View>

                 {recentNotes.slice(0, 3).map((note) => (
                   <TouchableOpacity key={note._id} style={[styles.noteRow, { borderColor: colors.border }]} onPress={() => nav("notes")}>
                     <View style={[styles.iconBox, { backgroundColor: colors.primaryTint || colors.primary + '10' }]}>
                       <Feather name="file-text" size={20} color={colors.primary} />
                     </View>
                     
                     <View style={styles.noteDetails}>
                       <Text style={[styles.noteTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                         {note.title}
                       </Text>
                       <Text style={[styles.noteSubtitle, { color: colors.textSecondary }]}>
                         {note.subjectId?.name || "Subject"} • {note.fileType || "PDF"}
                       </Text>
                     </View>
                     
                     <Feather name="download" size={20} color={colors.textMuted} />
                   </TouchableOpacity>
                 ))}
              </View>
            )}
          </View>
          </>
          )}
        </View>
      </ScrollView>

      {/* FAB for CRs */}
      {isCRorLR && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
          onPress={() => nav("announcements")} // For now navigate to announcements
          activeOpacity={0.8}
        >
          <Feather name="plus" size={24} color="#FFF" />
        </TouchableOpacity>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 8,
    paddingBottom: 40,
  },
  heroSection: {
    marginBottom: 24,
  },
  greetingCard: {
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    marginBottom: 16,
  },
  greetingSub: {
    fontSize: 13,
    fontWeight: "600",
  },
  greetingName: {
    fontSize: 18,
    fontWeight: "800",
    marginVertical: 2,
  },
  metaText: {
    fontSize: 12,
  },
  heroBottom: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  infoBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  infoBadgeText: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 6,
  },
  notifPromptBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  notifPromptTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  notifPromptSub: {
    fontSize: 12,
    marginTop: 2,
  },
  notifPromptBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  notifPromptBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
  },
  alertTag: {
    fontSize: 10,
    fontWeight: "700",
    color: "#E7A23A",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: "600",
  },
  section: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "500",
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHeader: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  cardActions: {
    padding: 16,
    paddingTop: 0,
    flexDirection: "row",
  },
  actionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: "rgba(0,0,0,0.05)",
  },
  statNum: {
    fontSize: 18,
    fontWeight: "600",
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  quickBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
    borderRightWidth: 1,
    borderRightColor: "rgba(0,0,0,0.05)",
  },
  quickBtnText: {
    fontSize: 12,
    fontWeight: "500",
  },
  hubGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  gridCard: {
    width: "47%",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  gridTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  gridSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 2,
  },
  listSub: {
    fontSize: 12,
  },
  listMeta: {
    fontSize: 12,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
  },
  iconBox: {
    padding: 10,
    borderRadius: 8,
    marginRight: 12,
  },
  noteDetails: {
    flex: 1,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  noteSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  }
});

export default DashboardScreen;
