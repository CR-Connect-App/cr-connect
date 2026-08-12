import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { triggerHaptic } from '../../services/haptics';
import RoleBadge from '../../components/RoleBadge';
import SurfaceCard from '../../components/SurfaceCard';
import AboutCRConnect from '../../components/AboutCRConnect';
import RoleSwitcher from '../../components/RoleSwitcher';
import Screen from '../../components/Screen';
import { APP_CONFIG } from '../../config/appConfig';
import { FeedbackScreen } from './FeedbackScreen';
import { useResponsiveLayout } from '../../utils/responsive';

export const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, role, logout, isCR, isLR, isSuperAdmin } = useAuth();
  const {
    isDarkMode,
    themeMode,
    setThemeMode,
    colors,
    pushNotificationsEnabled,
    togglePushNotifications,
    inAppNotificationsEnabled,
    toggleInAppNotifications,
    typingIndicatorEnabled,
    toggleTypingIndicator,
    readReceiptsEnabled,
    toggleReadReceipts,
    fontSize,
    setFontSize,
    hapticsEnabled,
    toggleHaptics,
  } = useTheme();

  const { isTabletOrLarger } = useResponsiveLayout();
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [activeSubModal, setActiveSubModal] = useState(null); // 'about' | 'privacy' | 'terms' | 'feedback'

  const handleLogout = () => {
    triggerHaptic('medium');
    Alert.alert('Confirm Sign Out', 'Are you sure you want to sign out of CR Connect?', [
      { text: 'Cancel', style: 'cancel', onPress: () => triggerHaptic('selection') },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          triggerHaptic('success');
          logout();
        },
      },
    ]);
  };

  // Sub-modal Content Renderer
  const renderSubModalContent = () => {
    if (!activeSubModal) return null;

    let title = '';
    let iconName = 'information-circle';

    switch (activeSubModal) {
      case 'about':
        title = 'About CR Connect';
        iconName = 'information-circle';
        break;
      case 'privacy':
        title = 'Privacy Policy';
        iconName = 'lock-closed';
        break;
      case 'terms':
        title = 'Terms & Conditions';
        iconName = 'document-text';
        break;
      case 'bug':
        title = 'Report a Bug';
        iconName = 'bug';
        break;
      case 'feedback':
        title = 'App Feedback';
        iconName = 'chatbubble-ellipses';
        break;
      default:
        break;
    }

    return (
      <Modal
        visible={!!activeSubModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveSubModal(null)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.subModalCard,
              {
                backgroundColor: colors.cardSolid,
                borderColor: colors.border,
                shadowColor: colors.shadowColor,
              },
            ]}
          >
            {/* Header */}
            <View style={[styles.modalHeaderRow, { borderBottomColor: colors.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View
                  style={[
                    styles.settingsIconBox,
                    { backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(90, 75, 218, 0.12)' },
                  ]}
                >
                  <Feather name={iconName} size={20} color={colors.primary} />
                </View>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>{title}</Text>
              </View>
              <TouchableOpacity
                style={[styles.closeModalBtn, { backgroundColor: colors.cardSecondary }]}
                onPress={() => setActiveSubModal(null)}
              >
                <Feather name="x" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              {/* ABOUT MODAL */}
              {activeSubModal === 'about' && (
                <View style={[styles.infoContent, { padding: 0, paddingVertical: 10 }]}>
                  <AboutCRConnect />
                </View>
              )}

              {/* PRIVACY POLICY */}
              {activeSubModal === 'privacy' && (
                <View style={styles.infoContent}>
                  <Text style={[styles.infoSectionHeading, { color: colors.textPrimary }]}>Data Privacy & Protection</Text>
                  <Text style={[styles.infoParagraph, { color: colors.textSecondary }]}>
                    Your privacy is our utmost priority. CR Connect collects only essential institutional information (Name, Roll Number, Branch, Division, and College Affiliation) required for academic coordination.
                  </Text>

                  <Text style={[styles.infoSectionHeading, { color: colors.textPrimary }]}>Private Desk Confidentiality</Text>
                  <Text style={[styles.infoParagraph, { color: colors.textSecondary }]}>
                    Messages sent to the CR Private Desk and LR Girls Desk are strictly confidential between you and the designated representative. They are never shared in public feeds or visible to other classmates.
                  </Text>

                  <Text style={[styles.infoSectionHeading, { color: colors.textPrimary }]}>Storage & Security</Text>
                  <Text style={[styles.infoParagraph, { color: colors.textSecondary }]}>
                    All authentication tokens and passwords are encrypted using industry-standard bcrypt hashing and JWT. Notes and attachments are securely stored in private cloud storage.
                  </Text>
                </View>
              )}

              {/* TERMS & CONDITIONS */}
              {activeSubModal === 'terms' && (
                <View style={styles.infoContent}>
                  <Text style={[styles.infoSectionHeading, { color: colors.textPrimary }]}>Academic Code of Conduct</Text>
                  <Text style={[styles.infoParagraph, { color: colors.textSecondary }]}>
                    By accessing CR Connect, all students and student leaders agree to maintain respectful, academic-focused communication. Harassment, spam, and inappropriate material are strictly prohibited.
                  </Text>

                  <Text style={[styles.infoSectionHeading, { color: colors.textPrimary }]}>Verified Study Materials</Text>
                  <Text style={[styles.infoParagraph, { color: colors.textSecondary }]}>
                    Only officially designated Class Representatives (CR) and Ladies Representatives (LR) are authorized to verify and publish academic notes to ensure high quality and syllabus compliance.
                  </Text>

                  <Text style={[styles.infoSectionHeading, { color: colors.textPrimary }]}>Account Responsibility</Text>
                  <Text style={[styles.infoParagraph, { color: colors.textSecondary }]}>
                    Users are responsible for safeguarding their login credentials and promptly reporting any suspicious activity or unauthorized access to the Super Administrator.
                  </Text>
                </View>
              )}

              {/* FEEDBACK */}
              {activeSubModal === 'feedback' && (
                <View style={[styles.infoContent, { padding: 0 }]}>
                  <FeedbackScreen onClose={() => setActiveSubModal(null)} />
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // Main Comprehensive Settings Modal Content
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
              maxWidth: isTabletOrLarger ? 600 : '100%', 
              alignSelf: 'center', 
              width: '100%'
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
                <Feather name="settings" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Settings</Text>
            </View>
            <TouchableOpacity
              style={[styles.closeModalBtn, { backgroundColor: colors.cardSecondary }]}
              onPress={() => setShowSettingsModal(false)}
            >
              <Feather name="x" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.settingsScroll} showsVerticalScrollIndicator={false}>
            {/* 1. ACCOUNT */}
            <Text style={[styles.settingsGroupHeader, { color: colors.textMuted }]}>ACCOUNT</Text>
            <TouchableOpacity
              style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => {
                setShowSettingsModal(false);
                navigation.navigate('ChangePassword');
              }}
              activeOpacity={0.7}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(90, 75, 218, 0.15)' }]}>
                  <Feather name="key" size={18} color={colors.primary} />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Change Password</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>
                    Update your account password
                  </Text>
                </View>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border, marginTop: 8 }]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                  <Feather name="log-out" size={18} color={colors.danger} />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Sign Out</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>
                    Securely log out of your account
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* 2. PREFERENCES */}
            <Text style={[styles.settingsGroupHeader, { color: colors.textMuted, marginTop: 18 }]}>PREFERENCES</Text>
            <View style={[styles.segmentedRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
              {[
                { id: 'light', label: 'Light', icon: 'sun' },
                { id: 'dark', label: 'Dark', icon: 'moon' },
                { id: 'system', label: 'System', icon: 'smartphone' },
              ].map((opt) => {
                const isSelected = themeMode === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.segmentBtn,
                      isSelected && [styles.segmentBtnActive, { backgroundColor: colors.primary, shadowColor: colors.primary }],
                    ]}
                    onPress={() => setThemeMode(opt.id)}
                    activeOpacity={0.8}
                  >
                    <Feather name={opt.icon} size={15} color={isSelected ? '#FFF' : colors.textSecondary} style={{ marginRight: 5 }} />
                    <Text style={[styles.segmentBtnText, { color: isSelected ? '#FFF' : colors.textSecondary, fontWeight: isSelected ? '700' : '600' }]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border, marginTop: 8 }]}>
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(46, 144, 250, 0.15)' }]}>
                  <Feather name="bell" size={18} color={colors.info} />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Notifications</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>Manage alerts & push</Text>
                </View>
              </View>
              <Switch value={pushNotificationsEnabled} onValueChange={togglePushNotifications} trackColor={{ false: colors.border, true: colors.primary }} thumbColor="#FFFFFF" />
            </View>

            <View style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border, marginTop: 8 }]}>
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                  <Feather name="smartphone" size={18} color="#EF4444" />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Haptic Feedback</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>Tactile vibration</Text>
                </View>
              </View>
              <Switch value={hapticsEnabled} onValueChange={toggleHaptics} trackColor={{ false: colors.border, true: colors.primary }} thumbColor="#FFFFFF" />
            </View>

            {/* 3. SUPPORT */}
            <Text style={[styles.settingsGroupHeader, { color: colors.textMuted, marginTop: 18 }]}>SUPPORT</Text>
            <TouchableOpacity
              style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
              onPress={() => setActiveSubModal('feedback')}
              activeOpacity={0.7}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
                  <Feather name="message-circle" size={18} color="#A855F7" />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>Give Feedback / Suggest Changes</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>Help us improve CR Connect</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </TouchableOpacity>

            {/* 4. ABOUT */}
            <Text style={[styles.settingsGroupHeader, { color: colors.textMuted, marginTop: 18 }]}>ABOUT</Text>
            <TouchableOpacity
              style={[styles.settingItemRow, { backgroundColor: colors.cardSecondary, borderColor: colors.border, marginBottom: 20 }]}
              onPress={() => setActiveSubModal('about')}
              activeOpacity={0.7}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.itemIconBox, { backgroundColor: 'rgba(46, 144, 250, 0.15)' }]}>
                  <Feather name="info" size={18} color={colors.info} />
                </View>
                <View style={styles.settingItemTextContainer}>
                  <Text style={[styles.settingItemTitle, { color: colors.textPrimary }]}>About CR Connect</Text>
                  <Text style={[styles.settingItemSub, { color: colors.textSecondary }]}>Version {APP_CONFIG.version}</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </TouchableOpacity>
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
      <Screen backgroundColor={colors.background}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, isTabletOrLarger && { maxWidth: 700, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Super Admin Executive Card */}
        <SurfaceCard active accentColor={colors.primary}>
          <View style={styles.idHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Feather name="shield" size={24} color={colors.primary} style={{ marginRight: 8 }} />
              <Text style={[styles.idCollege, { color: colors.textSecondary }]}>CR CONNECT PLATFORM</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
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
              <Feather name="shield" size={30} color="#FFF" />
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
                {themeMode === 'system' ? '⚙️ System' : isDarkMode ? '🌙 Dark' : '☀️ Light'}
              </Text>
            </View>
          </View>
        </SurfaceCard>

        {/* Preferences & Quick Settings Card */}
        <SurfaceCard>
          <View style={[styles.sectionHeaderRow, { alignItems: 'center', marginBottom: 12 }]}>
            <Text style={[styles.sectionHeader, { color: colors.textMuted, flex: 1 }]}>PREFERENCES & SETTINGS</Text>
            <TouchableOpacity
              style={[styles.primaryActionBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowSettingsModal(true)}
              activeOpacity={0.8}
            >
              <Feather name="settings" size={14} color="#FFF" style={{ marginRight: 6 }} />
              <Text style={styles.primaryActionBtnText}>Full Settings</Text>
              <Feather name="chevron-right" size={14} color="#FFF" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>

          {/* Quick Change Password */}
          <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('ChangePassword')}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Feather name="key" size={20} color={colors.textPrimary} style={{ marginRight: 10 }} />
              <View>
                <Text style={[styles.menuRowText, { color: colors.textPrimary }]}>Update Admin Password</Text>
                <Text style={[styles.menuRowSub, { color: colors.textSecondary }]}>
                  Change your master account credentials
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </SurfaceCard>

        {/* Super Admin Authorized Responsibilities */}
        <SurfaceCard>
          <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>SUPER ADMIN ROLES & SCOPE OF WORK</Text>
          <View style={styles.privilegeRow}>
            <Feather name="check-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              College, Branch & Department Hierarchy Configuration
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Feather name="check-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              Division Class Management & Semester Promotion
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Feather name="check-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              CR & LR Leadership Appointment & Removal
            </Text>
          </View>
          <View style={styles.privilegeRow}>
            <Feather name="check-circle" size={16} color={colors.primary} />
            <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
              Official Announcements & Emergency Broadcasts
            </Text>
          </View>
        </SurfaceCard>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: colors.dangerTint, borderColor: 'rgba(229, 72, 77, 0.25)' }]}
          onPress={handleLogout}
        >
          <Feather name="log-out" size={20} color={colors.danger} style={{ marginRight: 6 }} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>Sign Out of Super Admin</Text>
        </TouchableOpacity>

        {renderSettingsModal()}
        {renderSubModalContent()}
      </ScrollView>
      </Screen>
    );
  }

  // Student / CR / LR Profile View
  return (
    <Screen backgroundColor={colors.background}>
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isTabletOrLarger && { maxWidth: 700, alignSelf: 'center', width: '100%' }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Student ID Card */}
      <SurfaceCard active accentColor={colors.primary}>
        <View style={styles.idHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 12 }}>
            <Feather name="book" size={24} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.idCollege, { color: colors.textSecondary }]} numberOfLines={1}>
              {user?.collegeId?.name || 'St. Xavier Institute of Tech'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <RoleBadge role={role} />
          </View>
        </View>

        <View style={styles.idBody}>
          <View style={[styles.avatarBox, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
          </View>

          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={[styles.idName, { color: colors.textPrimary }]} numberOfLines={2}>
              {user?.name}
            </Text>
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
              {themeMode === 'system' ? '⚙️ System' : isDarkMode ? '🌙 Dark' : '☀️ Light'}
            </Text>
          </View>
        </View>
      </SurfaceCard>

      {/* Settings & Appearance Quick Card */}
      <SurfaceCard>
        <View style={[styles.sectionHeaderRow, { alignItems: 'center', marginBottom: 12 }]}>
          <Text style={[styles.sectionHeader, { color: colors.textMuted, flex: 1 }]}>SETTINGS & PREFERENCES</Text>
          <TouchableOpacity
            style={[styles.primaryActionBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowSettingsModal(true)}
            activeOpacity={0.8}
          >
            <Feather name="settings" size={14} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.primaryActionBtnText}>Full Settings</Text>
            <Feather name="chevron-right" size={14} color="#FFF" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>

        {/* Change Password */}
        <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('ChangePassword')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Feather name="key" size={20} color={colors.textPrimary} style={{ marginRight: 10 }} />
            <View>
              <Text style={[styles.menuRowText, { color: colors.textPrimary }]}>Change Password</Text>
              <Text style={[styles.menuRowSub, { color: colors.textSecondary }]}>
                Update your account password
              </Text>
            </View>
          </View>
          <Feather name="chevron-right" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* About App */}
        <TouchableOpacity style={styles.menuRow} onPress={() => setActiveSubModal('about')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Feather name="info" size={20} color={colors.textPrimary} style={{ marginRight: 10 }} />
            <View>
              <Text style={[styles.menuRowText, { color: colors.textPrimary }]}>About CR Connect</Text>
              <Text style={[styles.menuRowSub, { color: colors.textSecondary }]}>
                Version {APP_CONFIG.version} • Campus System
              </Text>
            </View>
          </View>
          <Feather name="chevron-right" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </SurfaceCard>

      {/* Student/CR Rights */}
      <SurfaceCard>
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          {isCR ? 'CR PRIVILEGES' : isLR ? 'LR PRIVILEGES' : 'STUDENT FEATURES'}
        </Text>
        <View style={styles.privilegeRow}>
          <Feather name="check-circle" size={16} color={colors.primary} />
          <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
            {isCR || isLR ? 'Manage & Verify Division Academic Notes' : 'Access & Download Verified Class Notes'}
          </Text>
        </View>
        <View style={styles.privilegeRow}>
          <Feather name="check-circle" size={16} color={colors.primary} />
          <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
            {isCR || isLR ? 'Broadcast Official Notices & Alerts' : 'Receive Instant Academic Announcements'}
          </Text>
        </View>
        <View style={styles.privilegeRow}>
          <Feather name="check-circle" size={16} color={colors.primary} />
          <Text style={[styles.privilegeText, { color: colors.textSecondary }]}>
            {isCR || isLR ? 'Respond to 1-on-1 Student Private Queries' : 'Send Confidential Queries to CR & LR Desks'}
          </Text>
        </View>
      </SurfaceCard>

      {/* Logout Action */}
      <TouchableOpacity
        style={[styles.logoutBtn, { backgroundColor: colors.dangerTint, borderColor: 'rgba(229, 72, 77, 0.25)' }]}
        onPress={handleLogout}
      >
        <Feather name="log-out" size={20} color={colors.danger} style={{ marginRight: 6 }} />
        <Text style={[styles.logoutText, { color: colors.danger }]}>Sign Out</Text>
      </TouchableOpacity>

      {renderSettingsModal()}
      {renderSubModalContent()}
    </ScrollView>
    </Screen>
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
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderRadius: 20,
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
    letterSpacing: 0.5,
  },
  settingsButtonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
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
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
  },
  idName: {
    fontSize: 17,
    fontWeight: '800',
  },
  idRoll: {
    fontSize: 13,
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
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  idMetaVal: {
    fontSize: 12,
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
    letterSpacing: 0.8,
  },
  sectionActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  primaryActionBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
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
    maxHeight: '90%',
    borderWidth: 1,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
  },
  subModalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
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
    maxHeight: 480,
  },
  settingsGroupHeader: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  segmentedRow: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  segmentBtnActive: {
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  segmentBtnText: {
    fontSize: 12.5,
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
    fontSize: 13.5,
    fontWeight: '700',
  },
  settingItemSub: {
    fontSize: 11,
    marginTop: 2,
  },
  fontSizePills: {
    flexDirection: 'row',
    gap: 6,
  },
  fontSizePillBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  infoContent: {
    paddingVertical: 6,
  },
  versionHero: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  appNameHero: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  appVersionTag: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  appTagline: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 6,
  },
  infoSectionHeading: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 4,
  },
  infoParagraph: {
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 8,
  },
  infoBullet: {
    fontSize: 12.5,
    lineHeight: 20,
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  catPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  textAreaInput: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
    minHeight: 100,
    marginBottom: 14,
  },
  starRatingRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 10,
  },
  submitActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    paddingVertical: 13,
    marginTop: 6,
  },
  submitActionText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default ProfileScreen;
