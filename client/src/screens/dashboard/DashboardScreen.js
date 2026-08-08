import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { registerForPushNotifications } from '../../services/notifications';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';

export const DashboardScreen = ({ navigation, onNavigate }) => {
  const { user, role, isCR, isLR, isStudent, isCRorLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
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
    } catch (e) {
      // Non-blocking
    }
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
    if (hour < 12) return 'Good Morning ☀️';
    if (hour < 17) return 'Good Afternoon 🌤️';
    return 'Good Evening 🌙';
  };

  const emergencyNotice = announcements.find((a) => a.isEmergency || a.isPinned);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Push Notification Enable Banner (if not allowed) */}
      {!notifsGranted && Platform.OS !== 'web' && (
        <TouchableOpacity
          style={[
            styles.notifPromptBanner,
            {
              backgroundColor: isDarkMode ? 'rgba(90, 75, 218, 0.16)' : 'rgba(90, 75, 218, 0.1)',
              borderColor: colors.primary,
            },
          ]}
          activeOpacity={0.85}
          onPress={handleEnableNotifications}
        >
          <View style={[styles.notifPromptIcon, { backgroundColor: colors.primary }]}>
            <Ionicons name="notifications" size={20} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1, marginHorizontal: 10 }}>
            <Text style={[styles.notifPromptTitle, { color: colors.textPrimary }]}>
              Enable Push Notifications
            </Text>
            <Text style={[styles.notifPromptSub, { color: colors.textSecondary }]}>
              Allow notifications to receive class alerts, notes & messages.
            </Text>
          </View>
          <View style={[styles.notifPromptBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.notifPromptBtnText}>Allow</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Welcome Hero Card */}
      <GlassCard style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.welcomeText, { color: colors.textSecondary }]}>{getGreeting()},</Text>
            <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
              {user?.name || 'Student'}
            </Text>
            <Text style={[styles.userMeta, { color: colors.primary }]}>
              Roll No: {user?.rollNo || 'N/A'} • Semester {user?.semester || 4}
            </Text>
          </View>
          <RoleBadge role={role} />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.heroBottom}>
          <View style={[styles.infoBadge, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
            <Ionicons name="grid-outline" size={13} color={colors.primary} />
            <Text style={[styles.infoBadgeText, { color: colors.textSecondary }]}>Div {user?.divisionId?.name || 'A'}</Text>
          </View>
          <View style={[styles.infoBadge, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
            <Ionicons name="location-outline" size={13} color={colors.success} />
            <Text style={[styles.infoBadgeText, { color: colors.textSecondary }]}>{user?.divisionId?.roomNo || 'CR-402'}</Text>
          </View>
          <View style={[styles.infoBadge, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
            <Ionicons name="school-outline" size={13} color={colors.warning} />
            <Text style={[styles.infoBadgeText, { color: colors.textSecondary }]} numberOfLines={1}>
              {user?.branchId?.name || 'Computer Engg'}
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* Emergency Notice / Pinned Alert Banner */}
      {emergencyNotice && (
        <TouchableOpacity
          style={[
            styles.alertBanner,
            {
              backgroundColor: isDarkMode ? 'rgba(231, 162, 58, 0.15)' : 'rgba(231, 162, 58, 0.12)',
              borderColor: 'rgba(231, 162, 58, 0.3)',
              borderLeftColor: colors.warning,
            },
          ]}
          activeOpacity={0.8}
          onPress={() => nav('announcements')}
        >
          <View style={[styles.alertIconBox, { backgroundColor: colors.warning }]}>
            <Ionicons name="megaphone" size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.alertTag}>PINNED ANNOUNCEMENT</Text>
            </View>
            <Text style={[styles.alertTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {emergencyNotice.title}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      )}

      {/* 🎓 CR & LR DIVISION REPRESENTATIVE COMMAND HUB */}
      {isCRorLR && (
        <GlassCard style={styles.crCommandCard} active accentColor={isLR ? colors.lrPrimary : colors.primary}>
          <View style={styles.crCommandHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons
                name={isLR ? 'flower' : 'ribbon'}
                size={22}
                color={isLR ? colors.lrPrimary : colors.warning}
                style={{ marginRight: 8 }}
              />
              <Text style={[styles.crCommandTitle, { color: colors.textPrimary }]}>
                {isLR ? 'Ladies Representative Command' : 'Class Representative Command'}
              </Text>
            </View>
            <View style={[styles.roleTag, { backgroundColor: isLR ? 'rgba(239, 111, 160, 0.2)' : 'rgba(231, 162, 58, 0.2)' }]}>
              <Text style={[styles.roleTagText, { color: isLR ? colors.lrPrimary : colors.warning }]}>
                {isLR ? 'LR ACTIVE' : 'CR ACTIVE'}
              </Text>
            </View>
          </View>

          <Text style={[styles.crCommandSub, { color: colors.textSecondary }]}>
            Division {user?.divisionId?.name || 'A'} • Real-time overview & coordination tools
          </Text>

          {/* Division Stats Grid */}
          <View style={[styles.crStatsGrid, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
            <View style={styles.crStatBox}>
              <Text style={[styles.crStatNum, { color: colors.textPrimary }]}>{announcements.length}</Text>
              <Text style={[styles.crStatLabel, { color: colors.textMuted }]}>Notices</Text>
            </View>
            <View style={styles.crStatBox}>
              <Text style={[styles.crStatNum, { color: colors.textPrimary }]}>{notesCount}</Text>
              <Text style={[styles.crStatLabel, { color: colors.textMuted }]}>Notes</Text>
            </View>
            <View style={styles.crStatBox}>
              <Text style={[styles.crStatNum, { color: colors.textPrimary }]}>{assignments.length}</Text>
              <Text style={[styles.crStatLabel, { color: colors.textMuted }]}>Tasks</Text>
            </View>
            <View style={styles.crStatBox}>
              <Text style={[styles.crStatNum, { color: colors.textPrimary }]}>{polls.length}</Text>
              <Text style={[styles.crStatLabel, { color: colors.textMuted }]}>Polls</Text>
            </View>
            <View style={styles.crStatBox}>
              <Text style={[styles.crStatNum, { color: colors.textPrimary }]}>{events.length}</Text>
              <Text style={[styles.crStatLabel, { color: colors.textMuted }]}>Events</Text>
            </View>
            <View style={styles.crStatBox}>
              <Text style={[styles.crStatNum, { color: colors.textPrimary }]}>{queriesCount}</Text>
              <Text style={[styles.crStatLabel, { color: colors.textMuted }]}>Queries</Text>
            </View>
          </View>

          {/* Quick Rep Actions */}
          <Text style={[styles.quickActionHeader, { color: colors.textMuted }]}>QUICK REPRESENTATIVE ACTIONS</Text>
          <View style={styles.quickActionRow}>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => nav('announcements')}
            >
              <Ionicons name="megaphone-outline" size={16} color={colors.primary} />
              <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Notice</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => nav('notes')}
            >
              <Ionicons name="cloud-upload-outline" size={16} color={colors.primary} />
              <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Notes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => nav('assignments')}
            >
              <Ionicons name="create-outline" size={16} color={colors.warning} />
              <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Task</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => nav('polls')}
            >
              <Ionicons name="bar-chart-outline" size={16} color={colors.success} />
              <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Poll</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => nav('events')}
            >
              <Ionicons name="calendar-outline" size={16} color={colors.primary} />
              <Text style={[styles.quickBtnText, { color: colors.textPrimary }]}>Event</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      )}

      {/* 🌸 LADIES REPRESENTATIVE (LR) INITIATIVE HIGHLIGHT */}
      {(isLR || user?.gender === 'female') && (
        <GlassCard style={styles.lrCard} active accentColor={colors.lrPrimary}>
          <View style={styles.lrHeader}>
            <View style={styles.lrTitleRow}>
              <Ionicons name="flower-outline" size={20} color={colors.lrPrimary} />
              <Text style={[styles.lrTitle, { color: colors.textPrimary }]}>Women in Engineering & Safety Hub</Text>
            </View>
            <View style={[styles.lrBadge, { backgroundColor: 'rgba(239, 111, 160, 0.2)' }]}>
              <Text style={[styles.lrBadgeText, { color: colors.lrPrimary }]}>LR EXCLUSIVE</Text>
            </View>
          </View>
          <Text style={[styles.lrDesc, { color: colors.textSecondary }]}>
            Access confidential guidance, submit private suggestions to LR, and participate in exclusive women's tech initiatives.
          </Text>
          <View style={styles.lrActions}>
            <TouchableOpacity
              style={[styles.lrActionBtn, { backgroundColor: colors.lrPrimary }]}
              onPress={() => nav('queries')}
            >
              <Ionicons name="chatbubbles" size={15} color="#FFF" style={{ marginRight: 5 }} />
              <Text style={styles.lrActionText}>Confidential Support</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.lrActionBtn,
                {
                  backgroundColor: isDarkMode ? 'rgba(239, 111, 160, 0.15)' : 'rgba(239, 111, 160, 0.1)',
                  borderWidth: 1,
                  borderColor: colors.lrPrimary,
                },
              ]}
              onPress={() => nav('polls')}
            >
              <Ionicons name="checkbox" size={15} color={colors.lrPrimary} style={{ marginRight: 5 }} />
              <Text style={[styles.lrActionText, { color: colors.lrPrimary }]}>Girls Polls</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      )}

      {/* 💬 COMMUNICATION CENTER QUICK ACCESS */}
      <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>COMMUNICATION CENTER</Text>
      <View style={styles.modulesGrid}>
        <TouchableOpacity
          style={[styles.moduleCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}
          onPress={() => nav('chat')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(90, 75, 218, 0.12)' }]}>
            <Ionicons name="chatbubbles" size={24} color={colors.primary} />
          </View>
          <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>💬 Public Chat</Text>
          <Text style={[styles.moduleSub, { color: colors.textSecondary }]}>Division Discussion</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.moduleCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}
          onPress={() => nav('chat')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(6, 182, 212, 0.15)' }]}>
            <Ionicons name="person" size={24} color="#22D3EE" />
          </View>
          <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>👨‍💼 Chat with CR</Text>
          <Text style={[styles.moduleSub, { color: colors.textSecondary }]}>Private 1-on-1</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.moduleCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}
          onPress={() => nav('chat')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(239, 111, 160, 0.15)' }]}>
            <Ionicons name="person" size={24} color={colors.lrPrimary} />
          </View>
          <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>👩‍💼 Chat with LR</Text>
          <Text style={[styles.moduleSub, { color: colors.textSecondary }]}>Confidential Support</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.moduleCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}
          onPress={() => nav('notes')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(46, 196, 143, 0.15)' }]}>
            <Ionicons name="document-text" size={24} color={colors.success} />
          </View>
          <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>📚 Notes Hub</Text>
          <Text style={[styles.moduleSub, { color: colors.textSecondary }]}>Unit-wise PDFs & Guides</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.moduleCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}
          onPress={() => nav('announcements')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
            <Ionicons name="notifications" size={24} color={colors.danger} />
          </View>
          <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>📢 Announcements</Text>
          <Text style={[styles.moduleSub, { color: colors.textSecondary }]}>Notices & Timetable</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.moduleCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}
          onPress={() => nav('profile')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(90, 75, 218, 0.12)' }]}>
            <Ionicons name="person-circle" size={24} color={colors.primary} />
          </View>
          <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>👤 My Profile</Text>
          <Text style={[styles.moduleSub, { color: colors.textSecondary }]}>ID, Settings & Logout</Text>
        </TouchableOpacity>
      </View>

      {/* UPCOMING ASSIGNMENTS PREVIEW */}
      <View style={styles.previewHeaderRow}>
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>UPCOMING DEADLINES</Text>
        <TouchableOpacity onPress={() => nav('assignments')}>
          <Text style={[styles.seeAllText, { color: colors.primary }]}>View All</Text>
        </TouchableOpacity>
      </View>

      {assignments.slice(0, 2).map((item) => (
        <GlassCard key={item._id} style={styles.deadlineCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[styles.deadlineTitle, { color: colors.textPrimary }]}>{item.title}</Text>
            <View style={[styles.dueBadge, { backgroundColor: 'rgba(231, 162, 58, 0.15)' }]}>
              <Text style={[styles.dueBadgeText, { color: colors.warning }]}>
                Due {new Date(item.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </Text>
            </View>
          </View>
          <Text style={[styles.deadlineSub, { color: colors.textSecondary }]}>{item.subjectId?.name || 'Subject'}</Text>
        </GlassCard>
      ))}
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
  heroCard: {
    padding: 18,
    marginBottom: 16,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  welcomeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  userMeta: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  heroBottom: {
    flexDirection: 'row',
    gap: 12,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
  },
  infoBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 6,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  alertIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E7A23A',
    letterSpacing: 0.5,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  crCommandCard: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 20,
    borderLeftWidth: 4,
  },
  crCommandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  crCommandTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  roleTag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  roleTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  crCommandSub: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  crStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
  },
  crStatBox: {
    alignItems: 'center',
    flex: 1,
  },
  crStatNum: {
    fontSize: 16,
    fontWeight: '800',
  },
  crStatLabel: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
  quickActionHeader: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  quickActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    paddingVertical: 8,
    borderRadius: 999,
    gap: 4,
  },
  quickBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  lrCard: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 20,
    borderLeftWidth: 4,
  },
  lrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  lrTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lrTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 6,
  },
  lrBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  lrBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  lrDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  lrActions: {
    flexDirection: 'row',
    gap: 10,
  },
  lrActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  lrActionText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 12,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  moduleCard: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
  },
  moduleIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  moduleSub: {
    fontSize: 11,
    marginTop: 2,
  },
  previewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
  },
  deadlineCard: {
    padding: 14,
    marginBottom: 8,
    borderRadius: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  deadlineTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  dueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginLeft: 8,
  },
  dueBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  deadlineSub: {
    fontSize: 12,
    marginTop: 4,
  },
  notifPromptBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  notifPromptIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifPromptTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  notifPromptSub: {
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  notifPromptBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  notifPromptBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

export default DashboardScreen;
