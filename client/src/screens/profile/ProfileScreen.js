import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';
import RoleSwitcher from '../../components/RoleSwitcher';

export const ProfileScreen = ({ onChangePassword }) => {
  const { user, role, logout, isCR, isLR, isSuperAdmin } = useAuth();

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
            <Text style={styles.idRoll}>{user?.rollNo || 'SUPER_ADMIN'}</Text>
            <Text style={styles.idBranch}>
              {user?.branchId?.name || 'Administrative Console'} • Sem {user?.semester || 4}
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

        {(isCR || isSuperAdmin) && (
          <View style={styles.privilegeRow}>
            <Ionicons name="ribbon" size={16} color="#F59E0B" />
            <Text style={[styles.privilegeText, { color: '#FBBF24', fontWeight: '700' }]}>
              CR Privilege: Broadcast Notices, Verify Notes & Manage Queries
            </Text>
          </View>
        )}

        {(isLR || isSuperAdmin) && (
          <View style={styles.privilegeRow}>
            <Ionicons name="flower" size={16} color="#EC4899" />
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

      {/* Fast Demo Role Switcher */}
      <RoleSwitcher />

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
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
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
    borderRadius: 30,
    backgroundColor: colors.crPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.crSecondary,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
  },
  idName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  idRoll: {
    fontSize: 13,
    color: colors.studentPrimary,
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
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 10,
  },
  logoutText: {
    color: '#EF4444',
    fontWeight: '700',
    fontSize: 14,
  },
});

export default ProfileScreen;
