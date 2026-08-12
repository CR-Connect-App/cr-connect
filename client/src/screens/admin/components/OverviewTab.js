import React from 'react';
import {
  View,
  Text,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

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
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="book" size={24} color="#10B981" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.colleges || colleges.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Colleges</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="git-branch" size={24} color="#3B82F6" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.branches || branches.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Branches</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="grid" size={24} color="#8B5CF6" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.divisions || divisions.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Divisions</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="book-open" size={24} color="#EC4899" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {subjects.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Subjects</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="users" size={24} color="#06B6D4" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.students || students.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Students</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="award" size={24} color="#F59E0B" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.crs || 0}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>CRs</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="heart" size={24} color="#F472B6" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.lrs || 0}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>LRs</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Feather name="file-text" size={24} color="#10B981" />
          <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
            {stats?.notes || 0}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Notes Uploaded</Text>
        </View>
      </View>
    </View>
  );
};

export default OverviewTab;
