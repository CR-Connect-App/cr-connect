import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export const RoleSwitcher = () => {
  const { role, user, quickDemoLogin, loading } = useAuth();

  const demoRoles = [
    { key: 'admin', label: '⚡ Super Admin', roleName: 'superadmin', desc: 'Manage Colleges, Branches, Reps' },
    { key: 'cr', label: '👑 CR (Rohan)', roleName: 'cr', desc: 'Broadcast, Approvals, Notes' },
    { key: 'lr', label: '🌸 LR (Ananya)', roleName: 'lr', desc: 'Women Initiatives, Girls Polls, Confidential' },
    { key: 'student', label: '🎓 Student (Aman)', roleName: 'student', desc: 'Notes, Q&A, Polls, RSVPs' },
    { key: 'newStudent', label: '🆕 New Student (Priya)', roleName: 'student', desc: 'First-time Login Test' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.liveIndicator}>
          <View style={styles.dot} />
          <Text style={styles.headerText}>LIVE DEMO ROLE SWITCHER</Text>
        </View>
        <Text style={styles.currentActive}>
          Active: <Text style={styles.currentRoleText}>{user?.name || role?.toUpperCase() || 'Guest'}</Text>
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {demoRoles.map((item) => {
          const isActive =
            (item.key === 'admin' && role === 'superadmin') ||
            (item.key === 'cr' && role === 'cr') ||
            (item.key === 'lr' && role === 'lr') ||
            (item.key === 'student' && role === 'student' && user?.rollNo === '22COMP104') ||
            (item.key === 'newStudent' && role === 'student' && user?.rollNo === '22COMP103');

          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.roleButton,
                isActive && styles.activeButton,
                item.key === 'admin' && styles.adminBtn,
                item.key === 'lr' && styles.lrBtn,
                item.key === 'cr' && styles.crBtn,
              ]}
              disabled={loading}
              onPress={() => quickDemoLogin(item.key)}
            >
              <Text style={[styles.buttonText, isActive && styles.activeText]}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  headerText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  currentActive: {
    fontSize: 11,
    color: '#64748B',
  },
  currentRoleText: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  scrollContent: {
    paddingVertical: 2,
    gap: 8,
  },
  roleButton: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginRight: 6,
  },
  adminBtn: {
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  crBtn: {
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  lrBtn: {
    borderColor: 'rgba(236, 72, 153, 0.3)',
  },
  activeButton: {
    backgroundColor: '#3B82F6',
    borderColor: '#60A5FA',
  },
  buttonText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  activeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default RoleSwitcher;
