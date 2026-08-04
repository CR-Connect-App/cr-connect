import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';

export const ProfileScreen = ({ onChangePassword }) => {
  const { user, role, logout, isCR, isLR, isSuperAdmin } = useAuth();

  if (isSuperAdmin) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Super Admin Executive Card */}
        <GlassCard style={[styles.idCard, { borderColor: 'rgba(139, 92, 246, 0.4)' }]} active accentColor="#8B5CF6">
          <View style={styles.idHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="shield-checkmark" size={24} color="#8B5CF6" style={{ marginRight: 8 }} />
              <Text style={[styles.idCollege, { color: '#C4B5FD' }]}>CR CONNECT PLATFORM</Text>
            </View>
            <RoleBadge role="superadmin" />
          </View>

          <View style={styles.idBody}>
            <View style={[styles.avatarBox, { backgroundColor: '#8B5CF6', borderColor: '#A78BFA' }]}>
              <Ionicons name="shield" size={30} color="#FFF" />
            </View>

            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.idName}>Platform Super Administrator</Text>
              <Text style={[styles.idRoll, { color: '#A78BFA' }]}>HIGHEST PLATFORM AUTHORITY</Text>
              <Text style={styles.idBranch}>System Governance & Operations</Text>
            </View>
          </View>

          <View style={styles.idFooter}>
            <View style={styles.idMetaItem}>
              <Text style={styles.idMetaLabel}>Access Level</Text>
              <Text style={[styles.idMetaVal, { color: '#10B981' }]}>Full Root Access</Text>
            </View>
            <View style={styles.idMetaItem}>
              <Text style={styles.idMetaLabel}>System Status</Text>
              <Text style={[styles.idMetaVal, { color: '#38BDF8' }]}>Operational</Text>
            </View>
            <View style={styles.idMetaItem}>
              <Text style={styles.idMetaLabel}>Scope</Text>
              <Text style={styles.idMetaVal}>Multi-College</Text>
            </View>
          </View>
        </GlassCard>

        {/* Super Admin Authorized Responsibilities */}
        <GlassCard style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>SUPER ADMIN ROLES & SCOPE OF WORK</Text>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color="#8B5CF6" />
            <Text style={styles.privilegeText}>College, Branch & Department Hierarchy Configuration</Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color="#8B5CF6" />
            <Text style={styles.privilegeText}>Division Class Management & Semester Promotion</Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color="#8B5CF6" />
            <Text style={styles.privilegeText}>CR & LR Leadership Appointment & Removal</Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color="#8B5CF6" />
            <Text style={styles.privilegeText}>Subject Curriculum & Course Management</Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color="#8B5CF6" />
            <Text style={styles.privilegeText}>Official Announcements & Emergency Broadcasts</Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color="#8B5CF6" />
            <Text style={styles.privilegeText}>Student Roster Creation & Password Resets</Text>
          </View>
        </GlassCard>

        {/* Account Security */}
        <GlassCard style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>ADMIN SECURITY</Text>
          <TouchableOpacity style={styles.menuRow} onPress={onChangePassword}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="key-outline" size={20} color={colors.textPrimary} style={{ marginRight: 10 }} />
              <Text style={styles.menuRowText}>Update Admin Password</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </GlassCard>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" style={{ marginRight: 6 }} />
          <Text style={styles.logoutText}>Sign Out of Super Admin</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Student / CR / LR Profile View
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Student ID Card */}
      <GlassCard style={styles.idCard} active accentColor={colors.crSecondary}>
        <View style={styles.idHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="school" size={24} color={colors.crSecondary} style={{ marginRight: 8 }} />
            <Text style={styles.idCollege}>{user?.collegeId?.name || 'St. Xavier Institute of Tech'}</Text>
          </View>
          <RoleBadge role={role} />
        </View>

        <View style={styles.idBody}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
          </View>

          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.idName}>{user?.name}</Text>
            <Text style={styles.idRoll}>{user?.rollNo || 'STUDENT'}</Text>
            <Text style={styles.idBranch}>
              {user?.branchId?.name || 'Department'} • Sem {user?.semester || 4}
            </Text>
          </View>
        </View>

        <View style={styles.idFooter}>
          <View style={styles.idMetaItem}>
            <Text style={styles.idMetaLabel}>Division</Text>
            <Text style={styles.idMetaVal}>{user?.divisionId?.name || 'A'}</Text>
          </View>
          <View style={styles.idMetaItem}>
            <Text style={styles.idMetaLabel}>Academic Year</Text>
            <Text style={styles.idMetaVal}>{user?.divisionId?.academicYear || '2025-2026'}</Text>
          </View>
          <View style={styles.idMetaItem}>
            <Text style={styles.idMetaLabel}>Gender</Text>
            <Text style={[styles.idMetaVal, { textTransform: 'capitalize' }]}>{user?.gender || 'N/A'}</Text>
          </View>
        </View>
      </GlassCard>

      {/* Role Capabilities Breakdown */}
      <GlassCard style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>AUTHORIZED ROLE PRIVILEGES</Text>
        <View style={styles.privilegeRow}>
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.privilegeText}>Access Class Notes, Unit Guides & Material Downloads</Text>
        </View>
        <View style={styles.privilegeRow}>
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.privilegeText}>Submit Assignments & Track Deadlines</Text>
        </View>
        <View style={styles.privilegeRow}>
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.privilegeText}>Vote in Division Polls & Participate in Discussions</Text>
        </View>

        {isCR && (
          <View style={styles.privilegeRow}>
            <Ionicons name="ribbon" size={16} color="#F59E0B" />
            <Text style={[styles.privilegeText, { color: '#FBBF24', fontWeight: '700' }]}>
              CR Privilege: Broadcast Notices, Verify Notes & Manage Queries
            </Text>
          </View>
        )}

        {isLR && (
          <View style={styles.privilegeRow}>
            <Ionicons name="heart" size={16} color="#EC4899" />
            <Text style={[styles.privilegeText, { color: '#F472B6', fontWeight: '700' }]}>
              LR Privilege: Girls-Only Broadcasts & Confidential Support
            </Text>
          </View>
        )}
      </GlassCard>

      {/* Account Security */}
      <GlassCard style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>SECURITY & CREDENTIALS</Text>
        <TouchableOpacity style={styles.menuRow} onPress={onChangePassword}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="key-outline" size={20} color={colors.textPrimary} style={{ marginRight: 10 }} />
            <Text style={styles.menuRowText}>Update Login Password</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </GlassCard>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color="#EF4444" style={{ marginRight: 6 }} />
        <Text style={styles.logoutText}>Sign Out of CR Connect</Text>
      </TouchableOpacity>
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
  idCard: {
    padding: 18,
    marginBottom: 16,
    backgroundColor: '#1A1B26',
    borderRadius: 20,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  idHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  idCollege: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    maxWidth: 200,
  },
  idBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarBox: {
    width: 60,
    height: 60,
    borderRadius: 999,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
  },
  idName: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  idRoll: {
    fontSize: 12,
    color: colors.primaryLight,
    fontWeight: '700',
    marginTop: 2,
  },
  idBranch: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  idFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  idMetaItem: {
    alignItems: 'center',
  },
  idMetaLabel: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  idMetaVal: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  sectionCard: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 20,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 12,
  },
  privilegeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  privilegeText: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  menuRowText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(229, 72, 77, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(229, 72, 77, 0.3)',
    borderRadius: 999,
    paddingVertical: 14,
    marginTop: 10,
  },
  logoutText: {
    color: colors.danger,
    fontWeight: '700',
    fontSize: 14,
  },
});

export default ProfileScreen;
