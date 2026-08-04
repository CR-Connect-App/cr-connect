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
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import GlassCard from '../../components/GlassCard';

export const LoginScreen = () => {
  const { login, adminLogin } = useAuth();
  const { colors } = useTheme();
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
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Branding Header */}
        <View style={styles.brandSection}>
          <View
            style={[
              styles.logoCircle,
              {
                backgroundColor: 'rgba(90, 75, 218, 0.15)',
                borderColor: 'rgba(90, 75, 218, 0.3)',
              },
            ]}
          >
            <Ionicons name="school" size={40} color={colors.primary} />
          </View>
          <Text style={[styles.appTitle, { color: colors.textPrimary }]}>CR CONNECT</Text>
          <Text style={[styles.appSubtitle, { color: colors.textSecondary }]}>
            Connecting Every Class. One Platform. Zero Confusion.
          </Text>
        </View>

        {/* Role Selector Pill Switcher */}
        <View style={[styles.tabContainer, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.tab, !isAdminTab && { backgroundColor: colors.primary }]}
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
            <Text style={[styles.tabText, { color: !isAdminTab ? '#FFF' : colors.textSecondary }]}>
              Student / CR / LR
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, isAdminTab && { backgroundColor: colors.primary }]}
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
            <Text style={[styles.tabText, { color: isAdminTab ? '#FFF' : colors.textSecondary }]}>
              Super Admin
            </Text>
          </TouchableOpacity>
        </View>

        {/* Rounded Glass Login Card */}
        <GlassCard style={styles.card}>
          <Text style={[styles.cardHeader, { color: colors.textPrimary }]}>
            {isAdminTab ? '🛡️ Super Admin Portal' : '🎓 Student Portal'}
          </Text>
          <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
            {isAdminTab
              ? 'Institutional access for college administrators and setup'
              : 'Sign in with your Roll Number. Initial password is your Roll Number.'}
          </Text>

          {errorMessage ? (
            <View style={[styles.errorBox, { backgroundColor: colors.dangerTint, borderColor: 'rgba(229, 72, 77, 0.25)' }]}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} style={{ marginRight: 6 }} />
              <Text style={[styles.errorText, { color: colors.danger }]}>{errorMessage}</Text>
            </View>
          ) : null}

          {!isAdminTab ? (
            <>
              {/* Roll Number Input */}
              <Text style={[styles.label, { color: colors.textSecondary }]}>ROLL NUMBER / ID *</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
                <Ionicons name="card-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  placeholder="e.g. 22COMP101"
                  placeholderTextColor={colors.textMuted}
                  value={rollNo}
                  onChangeText={setRollNo}
                  autoCapitalize="characters"
                />
              </View>

              {/* Password Input */}
              <Text style={[styles.label, { color: colors.textSecondary }]}>PASSWORD *</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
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
              <Text style={[styles.label, { color: colors.textSecondary }]}>ADMIN EMAIL / USERNAME *</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
                <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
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
              <Text style={[styles.label, { color: colors.textSecondary }]}>ADMIN PASSWORD *</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
                <Ionicons name="key-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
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
            style={[
              styles.submitButton,
              { backgroundColor: colors.primary, shadowColor: colors.primary },
              submitting && styles.submitButtonDisabled,
            ]}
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
    height: '100%',
    width: '100%',
    ...(Platform.OS === 'web' ? { minHeight: '100vh' } : {}),
  },
  container: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  appSubtitle: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 4,
    marginBottom: 18,
    width: '100%',
    maxWidth: 440,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 999,
  },
  tabText: {
    fontWeight: '700',
    fontSize: 13,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
  },
  cardHeader: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 12,
    marginBottom: 18,
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 12,
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
  },
  eyeIcon: {
    padding: 6,
  },
  submitButton: {
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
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
