import React from 'react';
import {
  View,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import GlassCard from '../../../components/GlassCard';
import { adminStyles as styles } from '../styles/adminStyles';

export const OverviewTab = ({
  stats,
  colleges,
  branches,
  divisions,
  subjects,
  students,
}) => {
  const { colors } = useTheme();

  return (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        SYSTEM OVERVIEW & ANALYTICS
      </Text>
      <View style={styles.statsGrid}>
        <GlassCard style={styles.statCard}>
          <Ionicons name="school" size={24} color="#10B981" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.colleges || colleges.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Colleges</Text>
        </GlassCard>

        <GlassCard style={styles.statCard}>
          <Ionicons name="git-network" size={24} color="#3B82F6" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.branches || branches.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Branches</Text>
        </GlassCard>

        <GlassCard style={styles.statCard}>
          <Ionicons name="grid" size={24} color="#8B5CF6" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.divisions || divisions.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Divisions</Text>
        </GlassCard>

        <GlassCard style={styles.statCard}>
          <Ionicons name="book" size={24} color="#EC4899" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {subjects.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Subjects</Text>
        </GlassCard>

        <GlassCard style={styles.statCard}>
          <Ionicons name="people" size={24} color="#06B6D4" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.students || students.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Students</Text>
        </GlassCard>

        <GlassCard style={styles.statCard}>
          <Ionicons name="ribbon" size={24} color="#F59E0B" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.crs || 0}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>CRs</Text>
        </GlassCard>

        <GlassCard style={styles.statCard}>
          <Ionicons name="heart" size={24} color="#F472B6" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.lrs || 0}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>LRs</Text>
        </GlassCard>

        <GlassCard style={styles.statCard}>
          <Ionicons name="document-text" size={24} color="#10B981" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.notes || 0}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Notes Uploaded</Text>
        </GlassCard>
      </View>
    </View>
  );
};

export default OverviewTab;
