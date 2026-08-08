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

export const AddSubjectModal = ({
  visible,
  onClose,
  subjectData,
  setSubjectData,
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
                { backgroundColor: 'rgba(236, 72, 153, 0.15)' },
              ]}
            >
              <Ionicons name="book" size={20} color="#EC4899" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Add Subject
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Semester {currentDivision?.semester || 4} curriculum
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Subject Name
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
              placeholder="e.g. Database Management Systems"
              placeholderTextColor={colors.textMuted}
              value={subjectData.name}
              onChangeText={(t) => setSubjectData({ ...subjectData, name: t })}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Subject Code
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
              placeholder="e.g. DBMS, ADS, SE, JAVA"
              placeholderTextColor={colors.textMuted}
              value={subjectData.code}
              onChangeText={(t) => setSubjectData({ ...subjectData, code: t })}
              autoCapitalize="characters"
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Faculty / Professor Name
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
              placeholder="e.g. Dr. A. Sharma"
              placeholderTextColor={colors.textMuted}
              value={subjectData.facultyName}
              onChangeText={(t) => setSubjectData({ ...subjectData, facultyName: t })}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Total Units / Modules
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
              placeholder="Default: 5"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(subjectData.totalUnits ?? 5)}
              onChangeText={(t) =>
                setSubjectData({ ...subjectData, totalUnits: Number(t) || 5 })
              }
            />
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: '#EC4899' }]}
              onPress={onSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Save Subject</Text>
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

export default AddSubjectModal;
