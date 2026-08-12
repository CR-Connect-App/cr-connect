import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { registerForPushNotifications } from '../../services/notifications';
import RoleBadge from '../../components/RoleBadge';

export const DashboardScreen = ({ navigation, onNavigate }) => {
  const { user, role, isCR, isLR, isStudent, isCRorLR } = useAuth();
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [polls, setPolls] = useState([]);
  const [events, setEvents] = useState([]);
  const [notesCount, setNotesCount] = useState(0);
  const [queriesCount, setQueriesCount] = useState(0);
  const [notifsGranted, setNotifsGranted] = useState(true);

  const checkNotificationPermission = async () => {
    if (Platform.OS === 'web') return;
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setNotifsGranted(status === 'granted');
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
      const [annRes, assignRes, pollRes, eventRes, notesRes, queriesRes] = await Promise.all([
        api.get('/announcements').catch(() => ({ data: { success: false } })),
        api.get('/assignments').catch(() => ({ data: { success: false } })),
        api.get('/polls').catch(() => ({ data: { success: false } })),
        api.get('/events').catch(() => ({ data: { success: false } })),
        api.get('/notes').catch(() => ({ data: { success: false } })),
        api.get('/queries').catch(() => ({ data: { success: false } })),
      ]);

      if (annRes.data?.success) setAnnouncements(annRes.data.announcements || []);
      if (assignRes.data?.success) setAssignments(assignRes.data.assignments || []);
      if (pollRes.data?.success) setPolls(pollRes.data.polls || []);
      if (eventRes.data?.success) setEvents(eventRes.data.events || []);
      if (notesRes.data?.success) setNotesCount(notesRes.data.notes?.length || notesRes.data.count || 0);
      if (queriesRes.data?.success) setQueriesCount(queriesRes.data.queries?.length || queriesRes.data.count || 0);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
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
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const emergencyNotice = announcements.find((a) => a.isEmergency || a.isPinned);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Push Notification Enable Banner */}
      {!notifsGranted && Platform.OS !== 'web' && (
        <TouchableOpacity
          style={[styles.notifPromptBanner, { backgroundColor: colors.surface, borderColor: colors.border }]}
          activeOpacity={0.8}
          onPress={handleEnableNotifications}
        >
          <Feather name="bell" size={20} color={colors.primary} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.notifPromptTitle, { color: colors.textPrimary }]}>Enable Notifications</Text>
            <Text style={[styles.notifPromptSub, { color: colors.textSecondary }]}>
              Stay updated with class alerts and messages.
            </Text>
          </View>
          <View style={[styles.notifPromptBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.notifPromptBtnText}>Allow</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Welcome Header */}
      <View style={styles.heroSection}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.welcomeText, { color: colors.textSecondary }]}>{getGreeting()},</Text>
            <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
              {user?.name || 'Student'}
            </Text>
            <Text style={[styles.userMeta, { color: colors.textMuted }]}>
              Roll No: {user?.rollNo || 'N/A'} • Sem {user?.semester || 4}
            </Text>
          </View>
          <RoleBadge role={role} />
        </View>

        <View style={styles.heroBottom}>
          <View style={[styles.infoBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Feather name="grid" size={12} color={colors.textSecondary} />
            <Text style={[styles.infoBadgeText, { color: colors.textPrimary }]}>Div {user?.divisionId?.name || 'A'}</Text>
          </View>
          <View style={[styles.infoBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Feather name="map-pin" size={12} color={colors.textSecondary} />
            <Text style={[styles.infoBadgeText, { color: colors.textPrimary }]}>{user?.divisionId?.roomNo || 'CR-402'}</Text>
          </View>
          <View style={[styles.infoBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Feather name="book" size={12} color={colors.textSecondary} />
            <Text style={[styles.infoBadgeText, { color: colors.textPrimary }]} numberOfLines={1}>
              {user?.branchId?.name || 'Computer Engg'}
            </Text>
          </View>
        </View>
      </View>

      {/* Emergency Notice / Pinned Alert */}
      {emergencyNotice && (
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
          onPress={() => nav('announcements')}
        >
          <Feather name="alert-triangle" size={18} color={colors.warning} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.alertTag}>PINNED NOTICE</Text>
            <Text style={[styles.alertTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {emergencyNotice.title}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      )}

      {/* Representative Tools */}
      {isCRorLR && (
        <View style={styles.section}>
          <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Representative Tools</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Division Overview</Text>
              <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>
                Div {user?.divisionId?.name || 'A'}
              </Text>
            </View>

            <View style={[styles.statsGrid, { borderTopColor: colors.border }]}>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: colors.textPrimary }]}>{announcements.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Notices</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: colors.textPrimary }]}>{notesCount}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Notes</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: colors.textPrimary }]}>{assignments.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Tasks</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: colors.textPrimary }]}>{polls.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Polls</Text>
              </View>
            </View>

            <View style={[styles.quickActions, { borderTopColor: colors.border }]}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => nav('announcements')}>
                <Feather name="bell" size={16} color={colors.textSecondary} />
                <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Notice</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => nav('notes')}>
                <Feather name="file-text" size={16} color={colors.textSecondary} />
                <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Notes</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickBtn} onPress={() => nav('assignments')}>
                <Feather name="check-square" size={16} color={colors.textSecondary} />
                <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Task</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* LR Exclusive */}
      {(isLR || user?.gender === 'female') && (
        <View style={styles.section}>
          <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Women's Cell</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="heart" size={16} color={colors.primary} style={{ marginRight: 8 }} />
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Confidential Support</Text>
              </View>
            </View>
            <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
              Submit private suggestions and participate in women's tech initiatives.
            </Text>
            <View style={styles.cardActions}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.primaryTint }]}
                onPress={() => nav('queries')}
              >
                <Text style={[styles.actionBtnText, { color: colors.primary }]}>Get Support</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Communication & Resources */}
      <View style={styles.section}>
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Hub</Text>
        <View style={styles.modulesGrid}>
          <TouchableOpacity
            style={[styles.moduleItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => nav('chat')}
          >
            <Feather name="message-square" size={20} color={colors.primary} style={styles.moduleIcon} />
            <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>Public Chat</Text>
            <Text style={[styles.moduleSub, { color: colors.textMuted }]}>Division discussion</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.moduleItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => nav('chat')}
          >
            <Feather name="user" size={20} color={colors.primary} style={styles.moduleIcon} />
            <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>Rep Chat</Text>
            <Text style={[styles.moduleSub, { color: colors.textMuted }]}>Private 1-on-1</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.moduleItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => nav('notes')}
          >
            <Feather name="book-open" size={20} color={colors.primary} style={styles.moduleIcon} />
            <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>Notes</Text>
            <Text style={[styles.moduleSub, { color: colors.textMuted }]}>Unit-wise PDFs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.moduleItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => nav('announcements')}
          >
            <Feather name="bell" size={20} color={colors.primary} style={styles.moduleIcon} />
            <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>Notices</Text>
            <Text style={[styles.moduleSub, { color: colors.textMuted }]}>Announcements</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Upcoming Deadlines */}
      {assignments.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionHeader, { color: colors.textSecondary, marginBottom: 0 }]}>Upcoming Tasks</Text>
            <TouchableOpacity onPress={() => nav('assignments')}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>View all</Text>
            </TouchableOpacity>
          </View>
          {assignments.slice(0, 3).map((item) => (
            <View key={item._id} style={[styles.listItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.listTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.listSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  {item.subjectId?.name || 'Subject'}
                </Text>
              </View>
              <Text style={[styles.listMeta, { color: colors.textMuted }]}>
                {new Date(item.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  heroSection: {
    marginBottom: 24,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 14,
    fontWeight: '400',
  },
  userName: {
    fontSize: 22,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 4,
  },
  userMeta: {
    fontSize: 13,
  },
  heroBottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  infoBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 6,
  },
  notifPromptBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  notifPromptTitle: {
    fontSize: 14,
    fontWeight: '600',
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
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
  },
  alertTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E7A23A',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '500',
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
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
    flexDirection: 'row',
  },
  actionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: 'rgba(0,0,0,0.05)',
  },
  statNum: {
    fontSize: 18,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderRightWidth: 1,
    borderRightColor: 'rgba(0,0,0,0.05)',
  },
  quickBtnText: {
    fontSize: 12,
    fontWeight: '500',
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moduleItem: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  moduleIcon: {
    marginBottom: 12,
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  moduleSub: {
    fontSize: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  listSub: {
    fontSize: 12,
  },
  listMeta: {
    fontSize: 12,
  },
});

export default DashboardScreen;
