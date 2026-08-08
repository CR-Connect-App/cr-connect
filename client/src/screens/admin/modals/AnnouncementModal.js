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

export const AnnouncementModal = ({
  visible,
  onClose,
  announcementData,
  setAnnouncementData,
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
                { backgroundColor: 'rgba(245, 158, 11, 0.15)' },
              ]}
            >
              <Ionicons name="megaphone" size={20} color="#F59E0B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Post Official Notice
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Broadcast announcements to students
              </Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Notice Title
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
              placeholder="e.g. Mid-Term Exam Schedule Released"
              placeholderTextColor={colors.textMuted}
              value={announcementData.title}
              onChangeText={(t) =>
                setAnnouncementData({ ...announcementData, title: t })
              }
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Notice Content
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  minHeight: 80,
                  textAlignVertical: 'top',
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="Enter detailed notice information..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={announcementData.content}
              onChangeText={(t) =>
                setAnnouncementData({ ...announcementData, content: t })
              }
            />

            {/* Category selection */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Category
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginVertical: 6 }}
            >
              {[
                'general',
                'exam',
                'holiday',
                'submission',
                'workshop',
                'placement',
              ].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.border,
                    },
                    announcementData.category === cat && [
                      styles.catChipActive,
                      {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      },
                    ],
                  ]}
                  onPress={() =>
                    setAnnouncementData({ ...announcementData, category: cat })
                  }
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: colors.textSecondary },
                      announcementData.category === cat && {
                        color: '#FFF',
                        fontWeight: '800',
                      },
                    ]}
                  >
                    {cat.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Toggles */}
            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8 }}>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor: colors.cardSecondary,
                    borderColor: colors.border,
                  },
                  announcementData.isPinned && [
                    styles.toggleBtnActive,
                    {
                      backgroundColor: '#F59E0B',
                      borderColor: '#F59E0B',
                    },
                  ],
                ]}
                onPress={() =>
                  setAnnouncementData({
                    ...announcementData,
                    isPinned: !announcementData.isPinned,
                  })
                }
              >
                <Ionicons
                  name="pin"
                  size={16}
                  color={announcementData.isPinned ? '#FFF' : colors.textSecondary}
                />
                <Text
                  style={{
                    color: announcementData.isPinned ? '#FFF' : colors.textSecondary,
                    marginLeft: 4,
                    fontWeight: '700',
                    fontSize: 12,
                  }}
                >
                  Pin Notice
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor: colors.cardSecondary,
                    borderColor: colors.border,
                  },
                  announcementData.isEmergency && [
                    styles.toggleBtnActive,
                    {
                      backgroundColor: '#EF4444',
                      borderColor: '#EF4444',
                    },
                  ],
                ]}
                onPress={() =>
                  setAnnouncementData({
                    ...announcementData,
                    isEmergency: !announcementData.isEmergency,
                  })
                }
              >
                <Ionicons
                  name="alert-circle"
                  size={16}
                  color={
                    announcementData.isEmergency ? '#FFF' : colors.textSecondary
                  }
                />
                <Text
                  style={{
                    color: announcementData.isEmergency
                      ? '#FFF'
                      : colors.textSecondary,
                    marginLeft: 4,
                    fontWeight: '700',
                    fontSize: 12,
                  }}
                >
                  Emergency Alert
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
              <Text style={styles.saveBtnText}>Broadcast Notice</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                },
              ]}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default AnnouncementModal;
