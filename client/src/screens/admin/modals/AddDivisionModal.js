import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { adminStyles as styles } from '../styles/adminStyles';

export const AddDivisionModal = ({
  visible,
  onClose,
  divisionData,
  setDivisionData,
  currentBranch,
  onSubmit,
}) => {
  const { colors, isDarkMode } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.modalOverlay,
          { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' },
        ]}
      >
        <View
          style={[
            styles.modalCard,
            { backgroundColor: colors.cardSolid, borderColor: colors.border },
          ]}
        >
          <View style={styles.modalHeaderRow}>
            <View
              style={[
                styles.modalIconBadge,
                { backgroundColor: 'rgba(139, 92, 246, 0.15)' },
              ]}
            >
              <Ionicons name="grid" size={20} color="#8B5CF6" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Add Class Division
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Under {currentBranch?.name || 'Selected Branch'}
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Division / Section
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. A, B, C or TY-A"
              placeholderTextColor={colors.textMuted}
              value={divisionData.name}
              onChangeText={(t) => setDivisionData({ ...divisionData, name: t })}
              autoCapitalize="characters"
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Semester (1 - 8)
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. 5"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={divisionData.semester ? String(divisionData.semester) : ''}
              onChangeText={(t) => {
                const val = t.replace(/[^0-9]/g, '');
                setDivisionData({ ...divisionData, semester: val ? Number(val) : '' });
              }}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Academic Year
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. 2026-2027"
              placeholderTextColor={colors.textMuted}
              value={divisionData.academicYear}
              onChangeText={(t) => setDivisionData({ ...divisionData, academicYear: t })}
            />
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: '#8B5CF6' }]}
              onPress={onSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Save Division</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.cancelBtn,
                { backgroundColor: colors.cardSecondary, borderColor: colors.border },
              ]}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default AddDivisionModal;
