import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export const RoleBadge = ({ role, size = 'md' }) => {
  const { colors } = useTheme();

  let label = 'Student';
  let bgColor = 'rgba(154, 163, 175, 0.12)';
  let textColor = colors.textSecondary;
  let borderColor = colors.studentPrimary;

  if (role === 'superadmin') {
    label = '⚡ Super Admin';
    bgColor = 'rgba(90, 75, 218, 0.15)';
    textColor = colors.adminPrimary;
    borderColor = colors.adminPrimary;
  } else if (role === 'cr') {
    label = '👑 CR';
    bgColor = 'rgba(46, 144, 250, 0.15)';
    textColor = colors.crPrimary;
    borderColor = colors.crPrimary;
  } else if (role === 'lr') {
    label = '🌸 LR';
    bgColor = 'rgba(239, 111, 160, 0.15)';
    textColor = colors.lrPrimary;
    borderColor = colors.lrPrimary;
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
