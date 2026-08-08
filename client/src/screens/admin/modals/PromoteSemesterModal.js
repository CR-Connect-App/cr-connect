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

export const PromoteSemesterModal = ({
  visible,
  onClose,
  targetPromoteSemester,
  setTargetPromoteSemester,
  currentDivision,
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
                { backgroundColor: 'rgba(16, 185, 129, 0.15)' },
              ]}
            >
              <Ionicons name="trending-up" size={20} color="#10B981" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Promote Semester
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Division {currentDivision?.name} (Current: Sem {currentDivision?.semester})
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Target Semester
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
              value={String(targetPromoteSemester ?? '')}
              onChangeText={(t) => setTargetPromoteSemester(Number(t) || 1)}
            />
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={onSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Confirm Promotion</Text>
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

export default PromoteSemesterModal;
