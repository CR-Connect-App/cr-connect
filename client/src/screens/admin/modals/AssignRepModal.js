import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { adminStyles as styles } from '../styles/adminStyles';

export const AssignRepModal = ({
  assigningRep,
  onClose,
  currentDivision,
  divisionStudents,
  handleAssignRep,
}) => {
  const { colors, isDarkMode } = useTheme();

  return (
    <Modal visible={!!assigningRep} transparent animationType="fade">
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
                {
                  backgroundColor:
                    assigningRep?.role === 'cr'
                      ? 'rgba(245, 158, 11, 0.15)'
                      : 'rgba(236, 72, 153, 0.15)',
                },
              ]}
            >
              <Ionicons
                name={assigningRep?.role === 'cr' ? 'ribbon' : 'heart'}
                size={20}
                color={assigningRep?.role === 'cr' ? '#F59E0B' : '#EC4899'}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Assign{' '}
                {assigningRep?.role === 'cr'
                  ? 'Class Representative (CR)'
                  : 'Ladies Representative (LR)'}
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Select a student from Division {currentDivision?.name}:
              </Text>
            </View>
          </View>

          <ScrollView style={{ maxHeight: 320, marginVertical: 10 }}>
            {divisionStudents
              .filter((s) => assigningRep?.role !== 'lr' || s.gender === 'female')
              .map((student) => (
                <TouchableOpacity
                  key={student._id}
                  style={[
                    styles.studentSelectRow,
                    {
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() =>
                    handleAssignRep(
                      assigningRep.divisionId,
                      student._id,
                      assigningRep.role
                    )
                  }
                  activeOpacity={0.7}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.studentSelectName,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {student.name}
                    </Text>
                    <Text
                      style={[
                        styles.studentSelectMeta,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Roll: {student.rollNo} • Gender: {student.gender}
                    </Text>
                  </View>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={24}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              ))}
            {divisionStudents.filter(
              (s) => assigningRep?.role !== 'lr' || s.gender === 'female'
            ).length === 0 && (
              <Text
                style={[
                  styles.emptyText,
                  { color: colors.textSecondary, marginVertical: 20 },
                ]}
              >
                {assigningRep?.role === 'lr'
                  ? 'No female students found in this division to assign as LR. Please add female students first.'
                  : 'No students found in this division. Please add students first.'}
              </Text>
            )}
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.cancelModalBtn,
              {
                backgroundColor: colors.cardSecondary,
                borderColor: colors.border,
              },
            ]}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.cancelModalText,
                { color: colors.textSecondary },
              ]}
            >
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default AssignRepModal;
