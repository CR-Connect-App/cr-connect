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

export const LoginScreen = () => {
  const { login, adminLogin } = useAuth();
  const [isAdminTab, setIsAdminTab] = useState(false);

  // Student / CR / LR fields
  const [rollNo, setRollNo] = useState('');
  const [password, setPassword] = useState('');

  // Super Admin fields
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setErrorMessage('');
    setSubmitting(true);
    try {
      if (isAdminTab) {
        if (!adminUsername || !adminPassword) {
          setErrorMessage('Please enter your Admin email/username and password');
          setSubmitting(false);
          return;
        }
        const res = await adminLogin(adminUsername.trim(), adminPassword.trim());
        if (!res.success) setErrorMessage(res.message || 'Invalid admin credentials');
      } else {
        if (!rollNo || !password) {
          setErrorMessage('Please enter your Roll Number and Password');
          setSubmitting(false);
          return;
        }
        const res = await login(rollNo, password);
        if (!res.success) setErrorMessage(res.message || 'Invalid Roll Number or Password');
      }
    } catch (err) {
      setErrorMessage('Connection error. Please check your network or backend server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Branding Header */}
        <View style={styles.brandSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="school" size={40} color={colors.primary} />
          </View>
          <Text style={styles.appTitle}>CR CONNECT</Text>
          <Text style={styles.appSubtitle}>Connecting Every Class. One Platform. Zero Confusion.</Text>
        </View>

        {/* Role Selector Pill Switcher */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, !isAdminTab && styles.activeTab]}
            onPress={() => {
              setIsAdminTab(false);
              setErrorMessage('');
            }}
            activeOpacity={0.8}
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
            activeOpacity={0.8}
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

        {/* Rounded Glass Login Card */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardHeader}>
            {isAdminTab ? '🛡️ Super Admin Portal' : '🎓 Student Portal'}
          </Text>
          <Text style={styles.cardSub}>
            {isAdminTab
              ? 'Institutional access for college administrators and setup'
              : 'Sign in with your Roll Number. Initial password is your Roll Number.'}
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
              <Text style={styles.label}>ROLL NUMBER / ID *</Text>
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
              <Text style={styles.label}>PASSWORD *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password (default is Roll Number)"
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
              <Text style={styles.label}>ADMIN EMAIL / USERNAME *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. admin@college.edu or admin"
                  placeholderTextColor={colors.textMuted}
                  value={adminUsername}
                  onChangeText={setAdminUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
              </View>

              {/* Admin Password */}
              <Text style={styles.label}>ADMIN PASSWORD *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="key-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter administrator password"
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

          {/* Full-Rounded Primary Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleLogin}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <View style={styles.btnRow}>
                <Text style={styles.submitButtonText}>{isAdminTab ? 'Login as Super Admin' : 'Sign In'}</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFF" style={{ marginLeft: 8 }} />
              </View>
            )}
          </TouchableOpacity>
        </GlassCard>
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
    marginVertical: 20,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(90, 75, 218, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(90, 75, 218, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  appSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#14161F',
    borderRadius: 999,
    padding: 4,
    marginBottom: 18,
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
    borderRadius: 999,
  },
  activeTab: {
    backgroundColor: colors.primary,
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
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    fontSize: 18,
    fontWeight: '800',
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
    backgroundColor: 'rgba(229, 72, 77, 0.15)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(229, 72, 77, 0.3)',
    marginBottom: 14,
  },
  errorText: {
    color: '#F87171',
    fontSize: 12,
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14161F',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    paddingHorizontal: 14,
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
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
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
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default LoginScreen;
