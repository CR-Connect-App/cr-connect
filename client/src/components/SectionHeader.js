import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../theme';

export const SectionHeader = ({ title, rightElement, style }) => {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title} adjustsFontSizeToFit numberOfLines={1}>
        {title}
      </Text>
      {rightElement && (
        <View style={styles.rightContent}>
          {rightElement}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.section,
    color: colors.textSecondary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    flex: 1,
  },
  rightContent: {
    marginLeft: spacing.sm,
  },
});

export default SectionHeader;
