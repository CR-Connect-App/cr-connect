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

export const AddCollegeModal = ({
  visible,
  onClose,
  collegeData,
  setCollegeData,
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
              <Ionicons name="school" size={20} color="#10B981" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Add New College
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Register an institution on CR Connect
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>College Name</Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. D.Y. Patil College of Engineering"
              placeholderTextColor={colors.textMuted}
              value={collegeData.name}
              onChangeText={(t) => setCollegeData({ ...collegeData, name: t })}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>College Code</Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. DYPCOE, PCCOE"
              placeholderTextColor={colors.textMuted}
              value={collegeData.code}
              onChangeText={(t) => setCollegeData({ ...collegeData, code: t })}
              autoCapitalize="characters"
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>City / Campus Location</Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. Pune, Akurdi"
              placeholderTextColor={colors.textMuted}
              value={collegeData.city}
              onChangeText={(t) => setCollegeData({ ...collegeData, city: t })}
            />
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={onSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Save College</Text>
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

export default AddCollegeModal;
