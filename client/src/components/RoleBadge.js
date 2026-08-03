import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export const RoleBadge = ({ role, size = 'md' }) => {
  let label = 'Student';
  let bgColor = 'rgba(6, 182, 212, 0.15)';
  let textColor = colors.studentPrimary;
  let borderColor = colors.studentPrimary;

  if (role === 'superadmin') {
    label = '⚡ Super Admin';
    bgColor = 'rgba(16, 185, 129, 0.15)';
    textColor = colors.adminPrimary;
    borderColor = colors.adminPrimary;
  } else if (role === 'cr') {
    label = '👑 Class Rep (CR)';
    bgColor = 'rgba(99, 102, 241, 0.18)';
    textColor = '#818CF8';
    borderColor = '#6366F1';
  } else if (role === 'lr') {
    label = '🌸 Ladies Rep (LR)';
    bgColor = 'rgba(236, 72, 153, 0.18)';
    textColor = '#F472B6';
    borderColor = '#EC4899';
  }

  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bgColor, borderColor: borderColor },
        isSmall && styles.badgeSmall,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: textColor },
          isSmall && styles.textSmall,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  textSmall: {
    fontSize: 10,
  },
});

export default RoleBadge;
