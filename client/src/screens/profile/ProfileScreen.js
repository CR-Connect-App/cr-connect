import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';

export const ProfileScreen = ({ onChangePassword }) => {
  const { user, role, logout, isCR, isLR, isSuperAdmin } = useAuth();
  const {
    isDarkMode,
    toggleDarkMode,
    colors,
    notificationsEnabled,
    toggleNotifications,
    soundEnabled,
    toggleSound,
    hapticsEnabled,
    toggleHaptics,
  } = useTheme();

  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Settings Modal Content
  const renderSettingsModal = () => (
    <Modal
      visible={showSettingsModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowSettingsModal(false)}
    >
      <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.settingsModalCard,
            {
              backgroundColor: colors.cardSolid,
              borderColor: colors.border,
              shadowColor: colors.shadowColor,
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.modalHeaderRow, { borderBottomColor: colors.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View
                style={[
                  styles.settingsIconBox,
                  { backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(90, 75, 218, 0.12)' },
                ]}
              >
                <Ionicons name="settings" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>App Settings</Text>
            </View>
            <TouchableOpacity
              style={[styles.closeModalBtn, { backgroundColor: colors.cardSecondary }]}
              onPress={() => setShowSettingsModal(false)}
            >
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.settingsScroll} showsVerticalScrollIndicator={false}>
            {/* Theme & Display Section */}
            <Text style={[styles.settingsGroupHeader, { color: colors.textMuted }]}>APPEARANCE & DISPLAY</Text>

            {/* Dark Mode Toggle */}
            <View style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
              <View style={styles.settingItemLeft}>
                <View
                  style={[
                    styles.itemIconBox,
                    { backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(231, 162, 58, 0.15)' },
                  ]}
                >
                  <Ionicons
                    name={isDarkMode ? 'moon' : 'sunny'}
                    size={20}
                    color={isDarkMode ? colors.primary : colors.warning}
                  />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Dark Mode</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>
                    {isDarkMode ? 'Midnight Dark Theme enabled' : 'Clean Light Theme (doc.html)'}
                  </Text>
                </View>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={toggleDarkMode}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Notifications Section */}
            <Text style={[styles.settingsGroupHeader, { color: colors.textMuted, marginTop: 16 }]}>
              NOTIFICATIONS & ALERTS
            </Text>

            <View style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(46, 144, 250, 0.15)' }]}>
                  <Ionicons name="notifications-outline" size={20} color={colors.info} />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Push Notifications</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>
                    Announcements, notices and CR updates
                  </Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={toggleNotifications}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View
              style={[
                styles.settingItemRow,
                { backgroundColor: colors.cardSecondary, borderColor: colors.border, marginTop: 8 },
              ]}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(47, 174, 102, 0.15)' }]}>
                  <Ionicons name="volume-medium-outline" size={20} color={colors.success} />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Sound Effects</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>
                    Audio feedback on incoming messages
                  </Text>
                </View>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={toggleSound}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View
              style={[
                styles.settingItemRow,
                { backgroundColor: colors.cardSecondary, borderColor: colors.border, marginTop: 8 },
              ]}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
                  <Ionicons name="phone-portrait-outline" size={20} color="#A855F7" />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Haptic Feedback</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>
                    Vibrate on taps, message send & actions
                  </Text>
                </View>
              </View>
              <Switch
                value={hapticsEnabled}
                onValueChange={toggleHaptics}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Security Section */}
            <Text style={[styles.settingsGroupHeader, { color: colors.textMuted, marginTop: 16 }]}>SECURITY</Text>

            <TouchableOpacity
              style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => {
                setShowSettingsModal(false);
                if (onChangePassword) onChangePassword();
              }}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(90, 75, 218, 0.15)' }]}>
                  <Ionicons name="key-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Change Password</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>
                    Update your account login password
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>

            {/* Build & Version Info */}
            <View style={[styles.aboutCard, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
                <Text style={[styles.aboutTitle, { color: colors.textPrimary }]}>CR CONNECT</Text>
              </View>
              <Text style={[styles.aboutSub, { color: colors.textSecondary }]}>
                Production Version 1.2.0 • High-Speed Class System
              </Text>
              <Text style={[styles.aboutMeta, { color: colors.textMuted }]}>
                Role: {role?.toUpperCase()} • College: {user?.collegeId?.code || 'MAIN'}
              </Text>
            </View>
          </ScrollView>

          {/* Close Action Button */}
          <TouchableOpacity
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowSettingsModal(false)}
          >
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  if (isSuperAdmin) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Super Admin Executive Card */}
        <GlassCard
          style={[styles.idCard, { borderColor: isDarkMode ? 'rgba(123, 111, 240, 0.4)' : colors.primary }]}
          active
          accentColor={colors.primary}
        >
          <View style={styles.idHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="shield-checkmark" size={24} color={colors.primary} style={{ marginRight: 8 }} />
              <Text style={[styles.idCollege, { color: colors.textSecondary }]}>CR CONNECT PLATFORM</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity
                style={[styles.settingsButtonPill, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => setShowSettingsModal(true)}
              >
                <Ionicons name="settings-outline" size={16} color={colors.textPrimary} />
                <Text style={[styles.settingsButtonText, { color: colors.textPrimary }]}>Settings</Text>
              </TouchableOpacity>
              <RoleBadge role="superadmin" />
            </View>
          </View>

          <View style={styles.idBody}>
            <View
              style={[
                styles.avatarBox,
                {
                  backgroundColor: colors.primary,
                  borderColor: isDarkMode ? '#988EF7' : 'rgba(90, 75, 218, 0.3)',
                },
              ]}
            >
              <Ionicons name="shield" size={30} color="#FFF" />
            </View>

            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.idName, { color: colors.textPrimary }]}>Platform Super Administrator</Text>
              <Text style={[styles.idRoll, { color: colors.primary }]}>HIGHEST PLATFORM AUTHORITY</Text>
              <Text style={[styles.idBranch, { color: colors.textSecondary }]}>System Governance & Operations</Text>
            </View>
          </View>

          <View style={[styles.idFooter, { borderColor: colors.border }]}>
            <View style={styles.idMetaItem}>
              <Text style={[styles.idMetaLabel, { color: colors.textMuted }]}>Access Level</Text>
              <Text style={[styles.idMetaVal, { color: colors.success }]}>Full Root Access</Text>
            </View>
            <View style={styles.idMetaItem}>
              <Text style={[styles.idMetaLabel, { color: colors.textMuted }]}>System Status</Text>
              <Text style={[styles.idMetaVal, { color: colors.info }]}>Operational</Text>
            </View>
            <View style={styles.idMetaItem}>
              <Text style={[styles.idMetaLabel, { color: colors.textMuted }]}>Theme</Text>
              <Text style={[styles.idMetaVal, { color: colors.textPrimary }]}>
                {isDarkMode ? '🌙 Dark' : '☀️ Light'}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* Preferences & Quick Theme Card */}
        <GlassCard style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>PREFERENCES & SETTINGS</Text>
            <TouchableOpacity onPress={() => setShowSettingsModal(true)}>
              <Text style={[styles.sectionActionText, { color: colors.primary }]}>Open Full Settings</Text>
            </TouchableOpacity>
          </View>

          {/* Inline Dark Mode Toggle */}
          <View style={[styles.inlineToggleRow, { borderBottomColor: colors.border }]}>
            <View style={styles.inlineToggleLeft}>
              <Ionicons
                name={isDarkMode ? 'moon' : 'sunny'}
                size={18}
                color={isDarkMode ? colors.primary : colors.warning}
                style={{ marginRight: 10 }}
              />
              <View>
                <Text style={[styles.menuRowText, { color: colors.textPrimary }]}>Dark Mode</Text>
                <Text style={[styles.menuRowSub, { color: colors.textSecondary }]}>
                  {isDarkMode ? 'Midnight dark theme enabled' : 'Clean light theme (doc.html)'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Change Password */}
          <TouchableOpacity style={styles.menuRow} onPress={onChangePassword}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="key-outline" size={20} color={colors.textPrimary} style={{ marginRight: 10 }} />
              <View>
                <Text style={[styles.menuRowText, { color: colors.textPrimary }]}>Update Admin Password</Text>
                <Text style={[styles.menuRowSub, { color: colors.textSecondary }]}>
                  Change your master account credentials
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </GlassCard>

        {/* Super Admin Authorized Responsibilities */}
        <GlassCard style={styles.sectionCard}>
          <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>SUPER ADMIN ROLES & SCOPE OF WORK</Text>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              College, Branch & Department Hierarchy Configuration
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              Division Class Management & Semester Promotion
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              CR & LR Leadership Appointment & Removal
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              Subject Curriculum & Course Management
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              Official Announcements & Emergency Broadcasts
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              Student Roster Creation & Password Resets
            </Text>
          </View>
        </GlassCard>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: colors.dangerTint, borderColor: 'rgba(229, 72, 77, 0.25)' }]}
          onPress={logout}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} style={{ marginRight: 6 }} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>Sign Out of Super Admin</Text>
        </TouchableOpacity>

        {renderSettingsModal()}
      </ScrollView>
    );
  }

  // Student / CR / LR Profile View
  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Student ID Card */}
      <GlassCard style={styles.idCard} active accentColor={colors.primary}>
        <View style={styles.idHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="school" size={24} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.idCollege, { color: colors.textSecondary }]}>
              {user?.collegeId?.name || 'St. Xavier Institute of Tech'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              style={[styles.settingsButtonPill, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => setShowSettingsModal(true)}
            >
              <Ionicons name="settings-outline" size={16} color={colors.textPrimary} />
              <Text style={[styles.settingsButtonText, { color: colors.textPrimary }]}>Settings</Text>
            </TouchableOpacity>
            <RoleBadge role={role} />
          </View>
        </View>

        <View style={styles.idBody}>
          <View style={[styles.avatarBox, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
          </View>

          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={[styles.idName, { color: colors.textPrimary }]}>{user?.name}</Text>
            <Text style={[styles.idRoll, { color: colors.primary }]}>{user?.rollNo || 'STUDENT'}</Text>
            <Text style={[styles.idBranch, { color: colors.textSecondary }]}>
              {user?.branchId?.name || 'Department'} • Sem {user?.semester || 4}
            </Text>
          </View>
        </View>

        <View style={[styles.idFooter, { borderColor: colors.border }]}>
          <View style={styles.idMetaItem}>
            <Text style={[styles.idMetaLabel, { color: colors.textMuted }]}>Division</Text>
            <Text style={[styles.idMetaVal, { color: colors.textPrimary }]}>{user?.divisionId?.name || 'A'}</Text>
          </View>
          <View style={styles.idMetaItem}>
            <Text style={[styles.idMetaLabel, { color: colors.textMuted }]}>Academic Year</Text>
            <Text style={[styles.idMetaVal, { color: colors.textPrimary }]}>
              {user?.divisionId?.academicYear || '2025-2026'}
            </Text>
          </View>
          <View style={styles.idMetaItem}>
            <Text style={[styles.idMetaLabel, { color: colors.textMuted }]}>Theme</Text>
            <Text style={[styles.idMetaVal, { color: colors.textPrimary }]}>
              {isDarkMode ? '🌙 Dark' : '☀️ Light'}
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* Settings & Appearance Quick Card */}
      <GlassCard style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>SETTINGS & PREFERENCES</Text>
          <TouchableOpacity onPress={() => setShowSettingsModal(true)}>
            <Text style={[styles.sectionActionText, { color: colors.primary }]}>More Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Dark Mode Quick Switch */}
        <View style={[styles.inlineToggleRow, { borderBottomColor: colors.border }]}>
          <View style={styles.inlineToggleLeft}>
            <Ionicons
              name={isDarkMode ? 'moon' : 'sunny'}
              size={18}
              color={isDarkMode ? colors.primary : colors.warning}
              style={{ marginRight: 10 }}
            />
            <View>
              <Text style={[styles.menuRowText, { color: colors.textPrimary }]}>Dark Mode</Text>
              <Text style={[styles.menuRowSub, { color: colors.textSecondary }]}>
                {isDarkMode ? 'Midnight dark theme enabled' : 'Clean light theme (doc.html)'}
              </Text>
            </View>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Change Password */}
        <TouchableOpacity style={styles.menuRow} onPress={onChangePassword}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="key-outline" size={20} color={colors.textPrimary} style={{ marginRight: 10 }} />
            <View>
              <Text style={[styles.menuRowText, { color: colors.textPrimary }]}>Update Login Password</Text>
              <Text style={[styles.menuRowSub, { color: colors.textSecondary }]}>
                Change your account password
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </GlassCard>

      {/* Role Capabilities Breakdown */}
      <GlassCard style={styles.sectionCard}>
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>AUTHORIZED ROLE PRIVILEGES</Text>
        <View style={styles.privilegeRow}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
            Access Class Notes, Unit Guides & Material Downloads
          </Text>
        </View>
        <View style={styles.privilegeRow}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
            Submit Assignments & Track Deadlines
          </Text>
        </View>
        <View style={styles.privilegeRow}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
            Vote in Division Polls & Participate in Discussions
          </Text>
        </View>

        {isCR && (
          <View style={styles.privilegeRow}>
            <Ionicons name="ribbon" size={16} color={colors.warning} />
            <Text style={[styles.privilegeText, { color: colors.warning, fontWeight: '700' }]}>
              CR Privilege: Broadcast Notices, Verify Notes & Manage Queries
            </Text>
          </View>
        )}

        {isLR && (
          <View style={styles.privilegeRow}>
            <Ionicons name="heart" size={16} color={colors.lrPrimary} />
            <Text style={[styles.privilegeText, { color: colors.lrPrimary, fontWeight: '700' }]}>
              LR Privilege: Girls-Only Broadcasts & Confidential Support
            </Text>
          </View>
        )}
      </GlassCard>

      {/* Logout Button */}
      <TouchableOpacity
        style={[styles.logoutBtn, { backgroundColor: colors.dangerTint, borderColor: 'rgba(229, 72, 77, 0.25)' }]}
        onPress={logout}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.danger} style={{ marginRight: 6 }} />
        <Text style={[styles.logoutText, { color: colors.danger }]}>Sign Out of CR Connect</Text>
      </TouchableOpacity>

      {renderSettingsModal()}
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
  idCard: {
    padding: 18,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderLeftWidth: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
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
    maxWidth: 160,
  },
  settingsButtonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    gap: 4,
  },
  settingsButtonText: {
    fontSize: 11,
    fontWeight: '700',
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
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(90, 75, 218, 0.3)',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
  },
  idName: {
    fontSize: 17,
    fontWeight: '800',
  },
  idRoll: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  idBranch: {
    fontSize: 12,
    marginTop: 2,
  },
  idFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  idMetaItem: {
    alignItems: 'center',
  },
  idMetaLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  idMetaVal: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  sectionCard: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sectionActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  inlineToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  inlineToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  privilegeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  privilegeText: {
    fontSize: 12,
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
  },
  menuRowSub: {
    fontSize: 11,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 14,
    marginTop: 10,
  },
  logoutText: {
    fontWeight: '700',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  settingsModalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  settingsIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  closeModalBtn: {
    padding: 6,
    borderRadius: 999,
  },
  settingsScroll: {
    maxHeight: 450,
  },
  settingsGroupHeader: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  settingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  itemIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingItemTextContainer: {
    flex: 1,
  },
  settingItemTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  settingItemSub: {
    fontSize: 11,
    marginTop: 2,
  },
  aboutCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 18,
    marginBottom: 10,
  },
  aboutTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  aboutSub: {
    fontSize: 11,
    marginTop: 4,
  },
  aboutMeta: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '600',
  },
  doneBtn: {
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  doneBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 15,
  },
});

export default ProfileScreen;
