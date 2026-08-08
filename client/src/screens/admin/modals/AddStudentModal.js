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

export const AddStudentModal = ({
  visible,
  onClose,
  studentData,
  setStudentData,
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
                { backgroundColor: 'rgba(90, 75, 218, 0.15)' },
              ]}
            >
              <Ionicons name="person-add" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Add Student to Class
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Division {currentDivision?.name || ''} • Semester {currentDivision?.semester || ''}
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View
              style={[
                styles.studentInfoBanner,
                {
                  backgroundColor: isDarkMode
                    ? 'rgba(59, 130, 246, 0.15)'
                    : 'rgba(59, 130, 246, 0.08)',
                  borderColor: isDarkMode
                    ? 'rgba(59, 130, 246, 0.3)'
                    : 'rgba(59, 130, 246, 0.2)',
                },
              ]}
            >
              <Text
                style={{
                  color: isDarkMode ? '#93C5FD' : '#1D4ED8',
                  fontSize: 12,
                  lineHeight: 17,
                }}
              >
                ℹ️ <Text style={{ fontWeight: '700' }}>Default Password</Text> is set to the
                student's <Text style={{ fontWeight: '700' }}>Roll Number</Text>. They will be
                prompted to change it on their first login.
              </Text>
            </View>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Roll Call Serial No.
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
              placeholder="e.g. 1"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={studentData.srNo}
              onChangeText={(t) => setStudentData({ ...studentData, srNo: t })}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Student Roll Number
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
              placeholder="e.g. TY2627CPE001"
              placeholderTextColor={colors.textMuted}
              value={studentData.rollNo}
              onChangeText={(t) => setStudentData({ ...studentData, rollNo: t })}
              autoCapitalize="characters"
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Student Full Name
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
              placeholder="e.g. PARAG PANKAJ JAIN"
              placeholderTextColor={colors.textMuted}
              value={studentData.name}
              onChangeText={(t) => setStudentData({ ...studentData, name: t })}
            />

            {/* Gender Selector (Optional) */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Gender (Optional)
            </Text>
            <View style={styles.genderContainer}>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  studentData.gender === 'male' && styles.genderBtnActiveMale,
                ]}
                onPress={() =>
                  setStudentData({
                    ...studentData,
                    gender: studentData.gender === 'male' ? '' : 'male',
                  })
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.genderBtnText,
                    { color: colors.textPrimary },
                    studentData.gender === 'male' && styles.genderBtnTextActive,
                  ]}
                >
                  👦 Male
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  studentData.gender === 'female' && styles.genderBtnActiveFemale,
                ]}
                onPress={() =>
                  setStudentData({
                    ...studentData,
                    gender: studentData.gender === 'female' ? '' : 'female',
                  })
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.genderBtnText,
                    { color: colors.textPrimary },
                    studentData.gender === 'female' && styles.genderBtnTextActive,
                  ]}
                >
                  👧 Female
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  studentData.gender === 'other' && styles.genderBtnActiveOther,
                ]}
                onPress={() =>
                  setStudentData({
                    ...studentData,
                    gender: studentData.gender === 'other' ? '' : 'other',
                  })
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.genderBtnText,
                    { color: colors.textPrimary },
                    studentData.gender === 'other' && styles.genderBtnTextActive,
                  ]}
                >
                  🧑 Other
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={onSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Add Student</Text>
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

export default AddStudentModal;
