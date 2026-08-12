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
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export const ChangePasswordScreen = ({ onComplete, onCancel }) => {
  const { changePassword, user, logout } = useAuth();
  const { colors } = useTheme();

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
      setErrorMessage('New password cannot be your roll number.');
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
      <View style={styles.formContainer}>
        <View style={styles.headerSection}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {user?.isFirstLogin ? 'Security setup' : 'Change password'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {user?.isFirstLogin
              ? `Welcome ${user?.name || 'Student'}! Please change your default password to continue.`
              : 'Update your account password.'}
          </Text>
        </View>

        {user?.isFirstLogin && (
          <View
            style={[
              styles.infoBanner,
              {
                backgroundColor: colors.primaryTint,
                borderColor: colors.border,
              },
            ]}
          >
            <Feather name="info" size={18} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.infoBannerText, { color: colors.textPrimary }]}>
              Default Password: <Text style={{ fontWeight: '600', color: colors.primary }}>{user?.rollNo}</Text>
            </Text>
          </View>
        )}

        {errorMessage ? (
          <View style={[styles.errorBox, { backgroundColor: colors.dangerTint, borderColor: colors.dangerTint }]}>
            <Feather name="alert-circle" size={16} color={colors.danger} style={{ marginRight: 8 }} />
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* 1. CURRENT PASSWORD */}
        <Text style={[styles.label, { color: colors.textPrimary }]}>
          {user?.isFirstLogin ? 'Current password (default: Roll Number)' : 'Current password'}
        </Text>
        <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder={user?.isFirstLogin ? `Default (${user?.rollNo || 'Roll No'})` : 'Enter current password'}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={oldPassword}
            onChangeText={setOldPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
            <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* 2. NEW PASSWORD */}
        <Text style={[styles.label, { color: colors.textPrimary }]}>New password</Text>
        <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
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
        <Text style={[styles.label, { color: colors.textPrimary }]}>Confirm new password</Text>
        <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder="Re-enter new password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        {/* Password Strength Checklist */}
        <View style={[styles.checklistRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.checkItem}>
            <Feather
              name={hasMinLength ? 'check-circle' : 'circle'}
              size={14}
              color={hasMinLength ? colors.success : colors.textMuted}
            />
            <Text style={[styles.checkText, { color: hasMinLength ? colors.textPrimary : colors.textMuted }]}>
              6+ characters
            </Text>
          </View>
          <View style={styles.checkItem}>
            <Feather
              name={hasNumber ? 'check-circle' : 'circle'}
              size={14}
              color={hasNumber ? colors.success : colors.textMuted}
            />
            <Text style={[styles.checkText, { color: hasNumber ? colors.textPrimary : colors.textMuted }]}>
              Contains number
            </Text>
          </View>
          <View style={styles.checkItem}>
            <Feather
              name={isMatch ? 'check-circle' : 'circle'}
              size={14}
              color={isMatch ? colors.success : colors.textMuted}
            />
            <Text style={[styles.checkText, { color: isMatch ? colors.textPrimary : colors.textMuted }]}>
              Passwords match
            </Text>
          </View>
        </View>

        {/* Primary Button */}
        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: colors.primary }, submitting && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitText}>
              {user?.isFirstLogin ? 'Update password' : 'Save password'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Cancel / Logout option */}
        {user?.isFirstLogin ? (
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={[styles.logoutText, { color: colors.textSecondary }]}>Sign out</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.logoutButton} onPress={onCancel}>
            <Text style={[styles.logoutText, { color: colors.textSecondary }]}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
  },
  headerSection: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
  },
  infoBannerText: {
    fontSize: 14,
    flex: 1,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 24,
  },
  errorText: {
    fontSize: 13,
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  eyeBtn: {
    padding: 8,
  },
  checklistRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 24,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkText: {
    fontSize: 12,
    fontWeight: '400',
  },
  submitButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFF',
    fontWeight: '500',
    fontSize: 15,
  },
  logoutButton: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '400',
  },
});

export default ChangePasswordScreen;
