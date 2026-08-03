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
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';

export const ChangePasswordScreen = ({ onComplete }) => {
  const { changePassword, user, logout } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setErrorMessage('');
    if (!oldPassword || !newPassword || !confirmPassword) {
      setErrorMessage('Please fill in all required fields');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters long');
      return;
    }
    if (newPassword.toUpperCase() === (user?.rollNo || '').toUpperCase()) {
      setErrorMessage('New password cannot be your default Roll Number. Please choose a new secure password.');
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
      setErrorMessage(res.message || 'Failed to update password');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <GlassCard style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="shield-checkmark" size={34} color={colors.warning} />
        </View>

        <Text style={styles.title}>
          {user?.isFirstLogin ? 'First Login Security Setup' : 'Update Your Password'}
        </Text>

        <Text style={styles.subtitle}>
          {user?.isFirstLogin
            ? `Welcome, ${user?.name || 'Student'}! Your default password is your Roll Number (${user?.rollNo || 'ID'}). For your account security, you must set a new personal password before accessing the Student Dashboard.`
            : 'Enter your current password and create a new secure password.'}
        </Text>

        {user?.isFirstLogin && (
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle" size={18} color="#60A5FA" style={{ marginRight: 8 }} />
            <Text style={styles.infoBannerText}>
              Roll No: <Text style={{ fontWeight: '800', color: '#93C5FD' }}>{user?.rollNo}</Text> • Div{' '}
              <Text style={{ fontWeight: '800', color: '#93C5FD' }}>{user?.division?.name || 'A'}</Text>
            </Text>
          </View>
        )}

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} style={{ marginRight: 6 }} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>
          {user?.isFirstLogin ? 'DEFAULT PASSWORD (YOUR ROLL NUMBER)' : 'CURRENT PASSWORD'}
        </Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder={user?.isFirstLogin ? `Enter ${user?.rollNo || 'Roll Number'}` : 'Current password'}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={oldPassword}
            onChangeText={setOldPassword}
            autoCapitalize="characters"
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>NEW SECURE PASSWORD</Text>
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

        <Text style={styles.label}>CONFIRM NEW PASSWORD</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="checkmark-done-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Re-enter new password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <TouchableOpacity
          style={[styles.submitButton, submitting && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.submitText}>
                {user?.isFirstLogin ? 'Save Password & Enter Dashboard' : 'Update Password'}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" style={{ marginLeft: 6 }} />
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Cancel and Log Out</Text>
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
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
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
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    width: '100%',
  },
  infoBannerText: {
    color: '#DBEAFE',
    fontSize: 12,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: 16,
    width: '100%',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12,
    flex: 1,
  },
  label: {
    fontSize: 11,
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
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    paddingHorizontal: 12,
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
  submitButton: {
    width: '100%',
    backgroundColor: colors.crPrimary,
    borderRadius: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: colors.crPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  logoutButton: {
    marginTop: 14,
    paddingVertical: 6,
  },
  logoutText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});

export default ChangePasswordScreen;
