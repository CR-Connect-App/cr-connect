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

export const AddBranchModal = ({
  visible,
  onClose,
  branchData,
  setBranchData,
  currentCollege,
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
                { backgroundColor: 'rgba(59, 130, 246, 0.15)' },
              ]}
            >
              <Ionicons name="git-network" size={20} color="#3B82F6" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Add Branch / Department
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Under {currentCollege?.name || 'Selected College'}
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Branch Name</Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. Computer Engineering, AI & DS"
              placeholderTextColor={colors.textMuted}
              value={branchData.name}
              onChangeText={(t) => setBranchData({ ...branchData, name: t })}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Branch Code</Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. COMP, AIDS, IT, ENTC"
              placeholderTextColor={colors.textMuted}
              value={branchData.code}
              onChangeText={(t) => setBranchData({ ...branchData, code: t })}
              autoCapitalize="characters"
            />
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: '#3B82F6' }]}
              onPress={onSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Save Branch</Text>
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

export default AddBranchModal;
