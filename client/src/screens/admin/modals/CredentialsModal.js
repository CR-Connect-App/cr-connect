import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { adminStyles as styles } from '../styles/adminStyles';

export const CredentialsModal = ({
  visible,
  onClose,
  importResult,
  handleCopyCredentials,
}) => {
  const { colors, isDarkMode } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={[
          styles.modalOverlay,
          { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' },
        ]}
      >
        <View
          style={[
            styles.bulkModalCard,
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
              <Ionicons name="checkmark-circle" size={22} color="#10B981" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                🎉 Bulk Import Successful!
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                {importResult?.message || 'Successfully created student accounts.'}
              </Text>
            </View>
          </View>

          {/* Results Statistics */}
          <View style={styles.bulkResultStatRow}>
            <View
              style={[
                styles.bulkStatCard,
                {
                  backgroundColor: isDarkMode
                    ? 'rgba(16, 185, 129, 0.15)'
                    : 'rgba(16, 185, 129, 0.1)',
                },
              ]}
            >
              <Text style={[styles.bulkStatNum, { color: '#10B981' }]}>
                {importResult?.importedCount || 0}
              </Text>
              <Text style={[styles.bulkStatLabel, { color: '#10B981' }]}>Imported</Text>
            </View>
            <View
              style={[
                styles.bulkStatCard,
                {
                  backgroundColor: isDarkMode
                    ? 'rgba(245, 158, 11, 0.15)'
                    : 'rgba(245, 158, 11, 0.1)',
                },
              ]}
            >
              <Text style={[styles.bulkStatNum, { color: '#F59E0B' }]}>
                {importResult?.skippedCount || 0}
              </Text>
              <Text style={[styles.bulkStatLabel, { color: '#F59E0B' }]}>
                Skipped (Existing)
              </Text>
            </View>
            <View
              style={[
                styles.bulkStatCard,
                {
                  backgroundColor: isDarkMode
                    ? 'rgba(239, 68, 68, 0.15)'
                    : 'rgba(239, 68, 68, 0.1)',
                },
              ]}
            >
              <Text style={[styles.bulkStatNum, { color: '#EF4444' }]}>
                {importResult?.errorCount || 0}
              </Text>
              <Text style={[styles.bulkStatLabel, { color: '#EF4444' }]}>Invalid</Text>
            </View>
          </View>

          {/* Credentials Roster Table */}
          <View
            style={[
              styles.bulkCredentialsCard,
              { backgroundColor: colors.cardSecondary, borderColor: colors.border },
            ]}
          >
            <View style={styles.bulkCredHeaderRow}>
              <Text style={[styles.bulkCredTitle, { color: colors.textPrimary }]}>
                🔑 Student Login Credentials
              </Text>
              <TouchableOpacity
                style={[styles.copyCredBtn, { backgroundColor: colors.primary }]}
                onPress={handleCopyCredentials}
                activeOpacity={0.8}
              >
                <Ionicons name="copy-outline" size={14} color="#FFF" />
                <Text style={styles.copyCredBtnText}>Copy All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView nestedScrollEnabled style={{ maxHeight: 220 }}>
              {importResult?.students?.map((s, idx) => (
                <View
                  key={s._id || idx}
                  style={[
                    styles.credRow,
                    {
                      backgroundColor:
                        idx % 2 === 0 ? colors.cardSolid : 'transparent',
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.credColSr, { color: colors.textMuted }]}>
                    {s.srNo || idx + 1}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.credColName, { color: colors.textPrimary }]}
                    >
                      {s.name}
                    </Text>
                    <Text style={[styles.credColMeta, { color: colors.textMuted }]}>
                      Roll:{' '}
                      <Text style={{ color: colors.primary, fontWeight: '700' }}>
                        {s.rollNo}
                      </Text>{' '}
                      • Pass:{' '}
                      <Text style={{ color: '#10B981', fontWeight: '700' }}>
                        {s.defaultPassword}
                      </Text>
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CredentialsModal;
