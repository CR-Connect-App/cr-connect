import React, { useState } from 'react';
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
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';

export const ChangePasswordScreen = ({ onComplete }) => {
  const { changePassword, user, logout } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Live password checklist validation
  const hasMinLength = newPassword.length >= 6;
  const hasNumber = /\d/.test(newPassword);
  const isMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const handleSubmit = async () => {
    setErrorMessage('');
    if (!oldPassword || !newPassword || !confirmPassword) {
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
    const res = await changePassword(oldPassword.trim(), newPassword.trim());
    setSubmitting(false);

    if (res.success) {
      if (onComplete) onComplete();
    } else {
      setErrorMessage(res.message || 'Failed to update password. Verify current password.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <GlassCard style={styles.card}>
        {/* Shield Icon Badge */}
        <View style={styles.iconCircle}>
          <Ionicons name="shield-checkmark" size={32} color={colors.primary} />
        </View>

        <Text style={styles.title}>
          {user?.isFirstLogin ? 'First Login Security Setup' : 'Change Account Password'}
        </Text>

        <Text style={styles.subtitle}>
          {user?.isFirstLogin
            ? `Welcome ${user?.name || 'Student'}! For account protection, please change your default Roll Number password before continuing.`
            : 'Enter your current password followed by your new password.'}
        </Text>

        {user?.isFirstLogin && (
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle-outline" size={18} color={colors.info} style={{ marginRight: 8 }} />
            <Text style={styles.infoBannerText}>
              Default Password: <Text style={{ fontWeight: '800', color: colors.textPrimary }}>{user?.rollNo}</Text>
            </Text>
          </View>
        )}

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} style={{ marginRight: 6 }} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* 1. CURRENT PASSWORD */}
        <Text style={styles.label}>
          {user?.isFirstLogin ? 'CURRENT PASSWORD (ROLL NUMBER) *' : 'CURRENT PASSWORD *'}
        </Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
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
        <Text style={styles.label}>NEW PASSWORD *</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="key-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={newPassword}
            onChangeText={setNewPassword}
          />
        </View>

        {/* 3. CONFIRM PASSWORD */}
        <Text style={styles.label}>CONFIRM NEW PASSWORD *</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="checkmark-circle-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Re-enter new password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        {/* Password Strength Checklist (Material You Spec) */}
        <View style={styles.checklistRow}>
          <View style={styles.checkItem}>
            <Ionicons
              name={hasMinLength ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={hasMinLength ? colors.success : colors.textMuted}
            />
            <Text style={[styles.checkText, hasMinLength && styles.checkTextActive]}>6+ characters</Text>
          </View>
          <View style={styles.checkItem}>
            <Ionicons
              name={hasNumber ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={hasNumber ? colors.success : colors.textMuted}
            />
            <Text style={[styles.checkText, hasNumber && styles.checkTextActive]}>Contains number</Text>
          </View>
          <View style={styles.checkItem}>
            <Ionicons
              name={isMatch ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={isMatch ? colors.success : colors.textMuted}
            />
            <Text style={[styles.checkText, isMatch && styles.checkTextActive]}>Passwords match</Text>
          </View>
        </View>

        {/* Full Rounded Android Primary Button */}
        <TouchableOpacity
          style={[styles.submitButton, submitting && { opacity: 0.6 }]}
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
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Cancel & Sign Out</Text>
        </TouchableOpacity>
      </GlassCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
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
    borderColor: colors.border,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(90, 75, 218, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(90, 75, 218, 0.3)',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 144, 250, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(46, 144, 250, 0.3)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
    width: '100%',
  },
  infoBannerText: {
    color: colors.textPrimary,
    fontSize: 12,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerTint,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(229, 72, 77, 0.25)',
    marginBottom: 16,
    width: '100%',
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textSecondary,
    alignSelf: 'flex-start',
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: colors.cardSecondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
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
    backgroundColor: colors.cardSecondary,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  checkText: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '500',
  },
  checkTextActive: {
    color: colors.success,
    fontWeight: '700',
  },
  submitButton: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    shadowColor: colors.primary,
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
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
});

export default ChangePasswordScreen;
