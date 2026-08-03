import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';

export const DashboardScreen = ({ navigation, onNavigate }) => {
  const { user, role, isCR, isLR, isStudent } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [polls, setPolls] = useState([]);
  const [events, setEvents] = useState([]);

  const fetchData = async () => {
    try {
      const [annRes, assignRes, pollRes, eventRes] = await Promise.all([
        api.get('/announcements'),
        api.get('/assignments'),
        api.get('/polls'),
        api.get('/events'),
      ]);

      if (annRes.data.success) setAnnouncements(annRes.data.announcements.slice(0, 3));
      if (assignRes.data.success) setAssignments(assignRes.data.assignments.slice(0, 2));
      if (pollRes.data.success) setPolls(pollRes.data.polls.slice(0, 2));
      if (eventRes.data.success) setEvents(eventRes.data.events.slice(0, 2));
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const nav = (screen) => {
    if (onNavigate) onNavigate(screen);
    else if (navigation) navigation.navigate(screen);
  };

  const emergencyNotice = announcements.find((a) => a.isEmergency || a.isPinned);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.crSecondary} />}
    >
      {/* Welcome Hero Card */}
      <GlassCard style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'Student'}</Text>
            <Text style={styles.userMeta}>
              Roll No: {user?.rollNo} • Semester {user?.semester || 4} (Div {user?.divisionId?.name || 'A'})
            </Text>
          </View>
          <RoleBadge role={role} />
        </View>

        <View style={styles.divider} />

        <View style={styles.heroBottom}>
          <View style={styles.infoBadge}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.infoBadgeText}>{user?.divisionId?.roomNo || 'Room CR-402'}</Text>
          </View>
          <View style={styles.infoBadge}>
            <Ionicons name="school-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.infoBadgeText}>{user?.branchId?.name || 'Computer Engineering'}</Text>
          </View>
        </View>
      </GlassCard>

      {/* Emergency Notice / Pinned Alert Banner */}
      {emergencyNotice && (
        <TouchableOpacity
          style={styles.alertBanner}
          activeOpacity={0.8}
          onPress={() => nav('announcements')}
        >
          <View style={styles.alertIconBox}>
            <Ionicons name="megaphone" size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.alertTag}>PINNED ANNOUNCEMENT</Text>
            </View>
            <Text style={styles.alertTitle} numberOfLines={1}>
              {emergencyNotice.title}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      )}

      {/* LADIES REPRESENTATIVE (LR) INITIATIVE HIGHLIGHT */}
      {(isLR || user?.gender === 'female') && (
        <GlassCard style={styles.lrCard} active accentColor={colors.lrPrimary}>
          <View style={styles.lrHeader}>
            <View style={styles.lrTitleRow}>
              <Ionicons name="flower-outline" size={20} color={colors.lrPrimary} />
              <Text style={styles.lrTitle}>Women in Engineering & Safety Hub</Text>
            </View>
            <View style={styles.lrBadge}>
              <Text style={styles.lrBadgeText}>LR EXCLUSIVE</Text>
            </View>
          </View>
          <Text style={styles.lrDesc}>
            Access confidential guidance, submit private suggestions to LR Ananya Deshmukh, and participate in exclusive women's tech initiatives.
          </Text>
          <View style={styles.lrActions}>
            <TouchableOpacity style={styles.lrActionBtn} onPress={() => nav('complaints')}>
              <Ionicons name="shield-checkmark" size={15} color="#FFF" style={{ marginRight: 5 }} />
              <Text style={styles.lrActionText}>Confidential Suggestion</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.lrActionBtn, { backgroundColor: 'rgba(236, 72, 153, 0.2)', borderWidth: 1, borderColor: colors.lrPrimary }]}
              onPress={() => nav('polls')}
            >
              <Ionicons name="checkbox" size={15} color={colors.lrPrimary} style={{ marginRight: 5 }} />
              <Text style={[styles.lrActionText, { color: '#F472B6' }]}>Girls Polls</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      )}

      {/* QUICK MODULE ACTIONS GRID */}
      <Text style={styles.sectionHeader}>EXPLORE PLATFORM MODULES</Text>
      <View style={styles.modulesGrid}>
        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('notes')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(99, 102, 241, 0.15)' }]}>
            <Ionicons name="document-text" size={24} color="#818CF8" />
          </View>
          <Text style={styles.moduleTitle}>Study Notes</Text>
          <Text style={styles.moduleSub}>Unit-wise PDFs & Verified Guides</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('announcements')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
            <Ionicons name="notifications" size={24} color="#F87171" />
          </View>
          <Text style={styles.moduleTitle}>Announcements</Text>
          <Text style={styles.moduleSub}>Notices, Timetable & Alerts</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('queries')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(6, 182, 212, 0.15)' }]}>
            <Ionicons name="chatbubbles" size={24} color="#22D3EE" />
          </View>
          <Text style={styles.moduleTitle}>Queries & Q&A</Text>
          <Text style={styles.moduleSub}>1-on-1 with CR/LR & Discussions</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('assignments')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
            <Ionicons name="create" size={24} color="#FBBF24" />
          </View>
          <Text style={styles.moduleTitle}>Assignments</Text>
          <Text style={styles.moduleSub}>Deadlines, Specs & Uploads</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('polls')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
            <Ionicons name="bar-chart" size={24} color="#34D399" />
          </View>
          <Text style={styles.moduleTitle}>Live Polls</Text>
          <Text style={styles.moduleSub}>Division Decisions & Voting</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('events')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(139, 92, 246, 0.15)' }]}>
            <Ionicons name="calendar" size={24} color="#A78BFA" />
          </View>
          <Text style={styles.moduleTitle}>Events</Text>
          <Text style={styles.moduleSub}>Hackathons, Sports & RSVP</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('lostfound')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(236, 72, 153, 0.15)' }]}>
            <Ionicons name="search" size={24} color="#F472B6" />
          </View>
          <Text style={styles.moduleTitle}>Lost & Found</Text>
          <Text style={styles.moduleSub}>Calculators, IDs & Keys</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('complaints')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(249, 115, 22, 0.15)' }]}>
            <Ionicons name="shield-outline" size={24} color="#FB923C" />
          </View>
          <Text style={styles.moduleTitle}>Complaint Box</Text>
          <Text style={styles.moduleSub}>Anonymous & Confidential</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => nav('resources')}>
          <View style={[styles.moduleIcon, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
            <Ionicons name="library" size={24} color="#60A5FA" />
          </View>
          <Text style={styles.moduleTitle}>Resources</Text>
          <Text style={styles.moduleSub}>Books, PYQs & Coding Sheets</Text>
        </TouchableOpacity>
      </View>

      {/* UPCOMING ASSIGNMENTS PREVIEW */}
      <View style={styles.previewHeaderRow}>
        <Text style={styles.sectionHeader}>UPCOMING DEADLINES</Text>
        <TouchableOpacity onPress={() => nav('assignments')}>
          <Text style={styles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      {assignments.map((item) => (
        <GlassCard key={item._id} style={styles.deadlineCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.deadlineTitle}>{item.title}</Text>
            <View style={styles.dueBadge}>
              <Text style={styles.dueBadgeText}>
                Due {new Date(item.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </Text>
            </View>
          </View>
          <Text style={styles.deadlineSub}>{item.subjectId?.name || 'Subject'}</Text>
        </GlassCard>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    color: colors.textSecondary,
    fontWeight: '500',
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 2,
  },
  userMeta: {
    fontSize: 12,
    color: colors.studentPrimary,
    marginTop: 4,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  heroBottom: {
    flexDirection: 'row',
    gap: 12,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoBadgeText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 6,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  alertIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FCA5A5',
    letterSpacing: 0.5,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFF',
    marginTop: 2,
  },
  lrCard: {
    padding: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(236, 72, 153, 0.08)',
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
    color: colors.textPrimary,
    marginLeft: 6,
  },
  lrBadge: {
    backgroundColor: 'rgba(236, 72, 153, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  lrBadgeText: {
    color: '#F472B6',
    fontSize: 10,
    fontWeight: '800',
  },
  lrDesc: {
    fontSize: 12,
    color: colors.textSecondary,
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
    backgroundColor: colors.lrPrimary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  lrActionText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textMuted,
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
    backgroundColor: colors.cardSolid,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  moduleIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  moduleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  moduleSub: {
    fontSize: 11,
    color: colors.textSecondary,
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
    color: colors.crSecondary,
  },
  deadlineCard: {
    padding: 14,
    marginBottom: 8,
  },
  deadlineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  dueBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },
  dueBadgeText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '700',
  },
  deadlineSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
});

export default DashboardScreen;
