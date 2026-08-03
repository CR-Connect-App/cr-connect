import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';
import RoleSwitcher from '../../components/RoleSwitcher';

export const LoginScreen = () => {
  const { login, adminLogin, quickDemoLogin, loading } = useAuth();
  const [isAdminTab, setIsAdminTab] = useState(false);

  // Student / CR / LR fields
  const [rollNo, setRollNo] = useState('22COMP101');
  const [password, setPassword] = useState('password123');

  // Super Admin fields
  const [adminUsername, setAdminUsername] = useState('admin@gmail.com');
  const [adminPassword, setAdminPassword] = useState('Admin@123');

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setErrorMessage('');
    setSubmitting(true);
    try {
      if (isAdminTab) {
        if (!adminUsername || !adminPassword) {
          setErrorMessage('Please fill in Admin username and password');
          setSubmitting(false);
          return;
        }
        const res = await adminLogin(adminUsername, adminPassword);
        if (!res.success) setErrorMessage(res.message);
      } else {
        if (!rollNo || !password) {
          setErrorMessage('Please fill in your Roll Number and Password / DOB');
          setSubmitting(false);
          return;
        }
        const res = await login(rollNo, password);
        if (!res.success) setErrorMessage(res.message);
      }
    } catch (err) {
      setErrorMessage('Connection error. Is backend server running?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <RoleSwitcher />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Branding */}
        <View style={styles.brandSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="school-outline" size={40} color={colors.crSecondary} />
          </View>
          <Text style={styles.appTitle}>CR CONNECT</Text>
          <Text style={styles.appSubtitle}>Your Campus. Your Class. Connected in Real-Time.</Text>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, !isAdminTab && styles.activeTab]}
            onPress={() => {
              setIsAdminTab(false);
              setErrorMessage('');
            }}
          >
            <Ionicons
              name="person-circle-outline"
              size={18}
              color={!isAdminTab ? '#FFF' : colors.textSecondary}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabText, !isAdminTab && styles.activeTabText]}>Student / CR / LR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, isAdminTab && styles.activeTab]}
            onPress={() => {
              setIsAdminTab(true);
              setErrorMessage('');
            }}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color={isAdminTab ? '#FFF' : colors.textSecondary}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabText, isAdminTab && styles.activeTabText]}>Super Admin</Text>
          </TouchableOpacity>
        </View>

        {/* Login Card */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardHeader}>
            {isAdminTab ? '⚡ Super Admin Portal' : '🎓 Student / Representative Portal'}
          </Text>
          <Text style={styles.cardSub}>
            {isAdminTab
              ? 'Authorized access for college administrators'
              : 'Sign in with your University Roll No and Password (or DOB DD/MM/YYYY)'}
          </Text>

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} style={{ marginRight: 6 }} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {!isAdminTab ? (
            <>
              {/* Roll Number Input */}
              <Text style={styles.label}>ROLL NUMBER / ID</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="card-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 22COMP101"
                  placeholderTextColor={colors.textMuted}
                  value={rollNo}
                  onChangeText={setRollNo}
                  autoCapitalize="characters"
                />
              </View>

              {/* Password Input */}
              <Text style={styles.label}>PASSWORD OR DOB (DD/MM/YYYY)</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter Password or DOB"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              {/* Admin Email or Username */}
              <Text style={styles.label}>ADMIN EMAIL / USERNAME</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="admin@gmail.com"
                  placeholderTextColor={colors.textMuted}
                  value={adminUsername}
                  onChangeText={setAdminUsername}
                  autoCapitalize="none"
                />
              </View>

              {/* Admin Password */}
              <Text style={styles.label}>ADMIN PASSWORD</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="key-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  value={adminPassword}
                  onChangeText={setAdminPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text style={styles.submitButtonText}>{isAdminTab ? 'Login as Super Admin' : 'Sign In to Portal'}</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFF" style={{ marginLeft: 8 }} />
              </>
            )}
          </TouchableOpacity>
        </GlassCard>

        {/* 1-Click Quick Autofill Shortcuts */}
        <View style={styles.shortcutsSection}>
          <Text style={styles.shortcutsTitle}>QUICK FILL PRESET CREDENTIALS:</Text>
          <View style={styles.presetGrid}>
            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => {
                setIsAdminTab(false);
                setRollNo('22COMP101');
                setPassword('password123');
              }}
            >
              <Text style={styles.presetTitle}>👑 Class Rep (CR)</Text>
              <Text style={styles.presetSub}>Roll: 22COMP101</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.presetButton, { borderColor: 'rgba(236, 72, 153, 0.3)' }]}
              onPress={() => {
                setIsAdminTab(false);
                setRollNo('22COMP102');
                setPassword('password123');
              }}
            >
              <Text style={[styles.presetTitle, { color: '#F472B6' }]}>🌸 Ladies Rep (LR)</Text>
              <Text style={styles.presetSub}>Roll: 22COMP102</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.presetButton}
              onPress={() => {
                setIsAdminTab(false);
                setRollNo('22COMP104');
                setPassword('password123');
              }}
            >
              <Text style={styles.presetTitle}>🎓 Student (Aman)</Text>
              <Text style={styles.presetSub}>Roll: 22COMP104</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.presetButton, { borderColor: 'rgba(16, 185, 129, 0.3)' }]}
              onPress={() => {
                setIsAdminTab(true);
                setAdminUsername('admin');
                setAdminPassword('admin123');
              }}
            >
              <Text style={[styles.presetTitle, { color: '#34D399' }]}>⚡ Super Admin</Text>
              <Text style={styles.presetSub}>User: admin</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  brandSection: {
    alignItems: 'center',
    marginVertical: 18,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  appSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.cardSolid,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    width: '100%',
    maxWidth: 440,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: colors.crPrimary,
  },
  tabText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  activeTabText: {
    color: '#FFF',
    fontWeight: '700',
  },
  card: {
    width: '100%',
    maxWidth: 440,
  },
  cardHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 18,
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: 14,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12,
    flex: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 12,
    fontSize: 14,
  },
  eyeIcon: {
    padding: 6,
  },
  submitButton: {
    backgroundColor: colors.crPrimary,
    borderRadius: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: colors.crPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  shortcutsSection: {
    width: '100%',
    maxWidth: 440,
    marginTop: 20,
  },
  shortcutsTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 10,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetButton: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: colors.cardSolid,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presetTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  presetSub: {
    fontSize: 11,
    color: colors.textSecondary,
  },
});

export default LoginScreen;
