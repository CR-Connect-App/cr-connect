import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import GlassCard from '../../components/GlassCard';

export const ChangePasswordScreen = ({ onComplete, onCancel }) => {
  const { changePassword, user, logout } = useAuth();
  const { colors, isDarkMode } = useTheme();

  // If first login, pre-fill default roll number password
  const [oldPassword, setOldPassword] = useState(user?.isFirstLogin ? (user?.rollNo || '') : '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.isFirstLogin && user?.rollNo && !oldPassword) {
      setOldPassword(user.rollNo);
    }
  }, [user]);

  // Live password checklist validation
  const hasMinLength = newPassword.length >= 6;
  const hasNumber = /\d/.test(newPassword);
  const isMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const handleSubmit = async () => {
    setErrorMessage('');
    const currentPass = (oldPassword || '').trim() || (user?.isFirstLogin ? (user?.rollNo || '').trim() : '');
    if (!currentPass || !newPassword || !confirmPassword) {
      setErrorMessage('Please fill in all required password fields');
      return;
    }
    if (!hasMinLength) {
      setErrorMessage('New password must be at least 6 characters long');
      return;
    }
    if (newPassword.toUpperCase() === (user?.rollNo || '').toUpperCase()) {
      setErrorMessage('New password cannot be your Roll Number. Choose a unique password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match');
      return;
    }

    setSubmitting(true);
    const res = await changePassword(currentPass, newPassword.trim());
    setSubmitting(false);

    if (res.success) {
      if (onComplete) onComplete();
    } else {
      setErrorMessage(res.message || 'Failed to update password. Verify current password.');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      <GlassCard style={[styles.card, { borderColor: colors.border }]}>
        {/* Shield Icon Badge */}
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: isDarkMode ? 'rgba(90, 75, 218, 0.25)' : 'rgba(90, 75, 218, 0.12)',
              borderColor: isDarkMode ? 'rgba(90, 75, 218, 0.5)' : 'rgba(90, 75, 218, 0.3)',
            },
          ]}
        >
          <Ionicons name="shield-checkmark" size={32} color={colors.primary} />
        </View>

        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {user?.isFirstLogin ? 'First Login Security Setup' : 'Change Account Password'}
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {user?.isFirstLogin
            ? `Welcome ${user?.name || 'Student'}! For account protection, please change your default Roll Number password before continuing.`
            : 'Enter your current password followed by your new password.'}
        </Text>

        {user?.isFirstLogin && (
          <View
            style={[
              styles.infoBanner,
              {
                backgroundColor: isDarkMode ? 'rgba(46, 144, 250, 0.16)' : 'rgba(46, 144, 250, 0.1)',
                borderColor: isDarkMode ? 'rgba(46, 144, 250, 0.4)' : 'rgba(46, 144, 250, 0.25)',
              },
            ]}
          >
            <Ionicons name="information-circle" size={20} color={colors.info} style={{ marginRight: 8 }} />
            <Text style={[styles.infoBannerText, { color: colors.textPrimary }]}>
              Default Password:{' '}
              <Text style={{ fontWeight: '800', color: colors.info }}>{user?.rollNo}</Text>{' '}
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>(Auto-filled)</Text>
            </Text>
          </View>
        )}

        {errorMessage ? (
          <View style={[styles.errorBox, { backgroundColor: colors.dangerTint }]}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} style={{ marginRight: 6 }} />
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* 1. CURRENT PASSWORD */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {user?.isFirstLogin ? 'CURRENT PASSWORD (DEFAULT: ROLL NUMBER) *' : 'CURRENT PASSWORD *'}
        </Text>
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: isDarkMode ? colors.cardSecondary : '#F8FAFC',
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder={user?.isFirstLogin ? `Default (${user?.rollNo || 'Roll No'})` : 'Enter current password'}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={oldPassword}
            onChangeText={setOldPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* 2. NEW PASSWORD */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>NEW PASSWORD *</Text>
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: isDarkMode ? colors.cardSecondary : '#F8FAFC',
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="key-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={newPassword}
            onChangeText={setNewPassword}
          />
        </View>

        {/* 3. CONFIRM PASSWORD */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>CONFIRM NEW PASSWORD *</Text>
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: isDarkMode ? colors.cardSecondary : '#F8FAFC',
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="checkmark-circle-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder="Re-enter new password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        {/* Password Strength Checklist (Material You Spec) */}
        <View
          style={[
            styles.checklistRow,
            {
              backgroundColor: isDarkMode ? colors.cardSecondary : '#F8FAFC',
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.checkItem}>
            <Ionicons
              name={hasMinLength ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={hasMinLength ? colors.success : colors.textMuted}
            />
            <Text
              style={[
                styles.checkText,
                { color: hasMinLength ? colors.success : colors.textMuted },
                hasMinLength && styles.checkTextActive,
              ]}
            >
              6+ characters
            </Text>
          </View>
          <View style={styles.checkItem}>
            <Ionicons
              name={hasNumber ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={hasNumber ? colors.success : colors.textMuted}
            />
            <Text
              style={[
                styles.checkText,
                { color: hasNumber ? colors.success : colors.textMuted },
                hasNumber && styles.checkTextActive,
              ]}
            >
              Contains number
            </Text>
          </View>
          <View style={styles.checkItem}>
            <Ionicons
              name={isMatch ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={isMatch ? colors.success : colors.textMuted}
            />
            <Text
              style={[
                styles.checkText,
                { color: isMatch ? colors.success : colors.textMuted },
                isMatch && styles.checkTextActive,
              ]}
            >
              Passwords match
            </Text>
          </View>
        </View>

        {/* Full Rounded Android Primary Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: colors.primary, shadowColor: colors.primary },
            submitting && { opacity: 0.6 },
          ]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <View style={styles.btnRow}>
              <Text style={styles.submitText}>
                {user?.isFirstLogin ? 'Update Password & Continue' : 'Save New Password'}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" style={{ marginLeft: 6 }} />
            </View>
          )}
        </TouchableOpacity>

        {/* Cancel / Logout option */}
        {user?.isFirstLogin ? (
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={[styles.logoutText, { color: colors.textMuted }]}>Cancel & Sign Out</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.logoutButton, { flexDirection: 'row', alignItems: 'center' }]} onPress={onCancel}>
            <Ionicons name="arrow-back" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
            <Text style={[styles.logoutText, { color: colors.textMuted }]}>Back to Settings</Text>
          </TouchableOpacity>
        )}
      </GlassCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingVertical: 40,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
    width: '100%',
  },
  infoBannerText: {
    fontSize: 12,
    flex: 1,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(229, 72, 77, 0.25)',
    marginBottom: 16,
    width: '100%',
  },
  errorText: {
    fontSize: 12,
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    alignSelf: 'flex-start',
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
  },
  eyeBtn: {
    padding: 6,
  },
  checklistRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  checkText: {
    fontSize: 10,
    fontWeight: '500',
  },
  checkTextActive: {
    fontWeight: '700',
  },
  submitButton: {
    width: '100%',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  logoutButton: {
    marginTop: 14,
    paddingVertical: 8,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default ChangePasswordScreen;
