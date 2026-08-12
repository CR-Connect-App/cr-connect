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
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import SurfaceCard from '../../components/SurfaceCard';

export const LoginScreen = () => {
  const { login, adminLogin } = useAuth();
  const { colors, typography } = useTheme();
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
          setErrorMessage('Please enter your admin email and password');
          setSubmitting(false);
          return;
        }
        const res = await adminLogin(adminUsername.trim(), adminPassword.trim());
        if (!res.success) setErrorMessage(res.message || 'Invalid admin credentials');
      } else {
        if (!rollNo || !password) {
          setErrorMessage('Please enter your roll number and password');
          setSubmitting(false);
          return;
        }
        const res = await login(rollNo, password);
        if (!res.success) setErrorMessage(res.message || 'Invalid roll number or password');
      }
    } catch (err) {
      setErrorMessage('Connection error. Please check your network.');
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
        <View style={styles.formContainer}>
          {/* Minimal Branding */}
          <View style={styles.brandSection}>
            <Text style={[styles.appTitle, { color: colors.textPrimary }]}>CR Connect</Text>
            <Text style={[styles.appSubtitle, { color: colors.textSecondary }]}>
              Your class, connected.
            </Text>
          </View>

          <SurfaceCard>
            {/* Minimal Role Selector */}
            <View style={[styles.tabContainer, { borderBottomColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.tab, !isAdminTab && { borderBottomColor: colors.primary }]}
                onPress={() => {
                  setIsAdminTab(false);
                  setErrorMessage('');
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, { color: !isAdminTab ? colors.textPrimary : colors.textMuted, fontWeight: !isAdminTab ? '500' : '400' }]}>
                  Student / CR / LR
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tab, isAdminTab && { borderBottomColor: colors.primary }]}
                onPress={() => {
                  setIsAdminTab(true);
                  setErrorMessage('');
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, { color: isAdminTab ? colors.textPrimary : colors.textMuted, fontWeight: isAdminTab ? '500' : '400' }]}>
                  Super Admin
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Form */}
            <View style={styles.formSection}>
            {errorMessage ? (
              <View style={[styles.errorBox, { backgroundColor: colors.dangerTint, borderColor: colors.dangerTint }]}>
                <Feather name="alert-circle" size={16} color={colors.danger} style={{ marginRight: 8 }} />
                <Text style={[styles.errorText, { color: colors.danger }]}>{errorMessage}</Text>
              </View>
            ) : null}

            {!isAdminTab ? (
              <>
                <Text style={[styles.label, { color: colors.textPrimary }]}>Roll number / ID</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="e.g. 22COMP101"
                    placeholderTextColor={colors.textMuted}
                    value={rollNo}
                    onChangeText={setRollNo}
                    autoCapitalize="characters"
                  />
                </View>

                <Text style={[styles.label, { color: colors.textPrimary }]}>Password</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Feather
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={[styles.label, { color: colors.textPrimary }]}>Admin email</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="admin@college.edu"
                    placeholderTextColor={colors.textMuted}
                    value={adminUsername}
                    onChangeText={setAdminUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                  />
                </View>

                <Text style={[styles.label, { color: colors.textPrimary }]}>Password</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="Enter administrator password"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    value={adminPassword}
                    onChangeText={setAdminPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Feather
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </>
            )}

            <TouchableOpacity
              style={[
                styles.submitButton,
                { backgroundColor: colors.primary },
                submitting && styles.submitButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={submitting}
              activeOpacity={0.8}
            >
              {submitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitButtonText}>Sign in</Text>
              )}
            </TouchableOpacity>
          </View>
          </SurfaceCard>
        </View>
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
  },
  brandSection: {
    marginBottom: 40,
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 8,
  },
  appSubtitle: {
    fontSize: 15,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 13,
  },
  formSection: {
    width: '100%',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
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
  eyeIcon: {
    padding: 8,
  },
  submitButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '500',
  },
});

export default LoginScreen;
