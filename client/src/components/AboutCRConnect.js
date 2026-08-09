import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { APP_CONFIG } from '../config/appConfig';
import GlassCard from './GlassCard';

export const AboutCRConnect = () => {
  const { colors, isDarkMode } = useTheme();

  return (
    <GlassCard style={[styles.card, { borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>
        {APP_CONFIG.name}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Academic communication & class coordination platform
      </Text>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <Text style={[styles.madeBy, { color: colors.textPrimary }]}>
        Developed & Maintained by <Text style={styles.highlight}>{APP_CONFIG.ownerName}</Text>
      </Text>

      <Text style={[styles.version, { color: colors.textMuted }]}>
        Version <Text style={{ fontWeight: '700' }}>{APP_CONFIG.version}</Text>
      </Text>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 24,
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    width: '80%',
    marginBottom: 16,
  },
  madeBy: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  highlight: {
    fontWeight: '800',
    color: '#8B5CF6',
  },
  version: {
    fontSize: 12,
  },
});

export default AboutCRConnect;
