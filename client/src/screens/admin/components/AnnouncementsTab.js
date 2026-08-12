import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

import { adminStyles as styles } from '../styles/adminStyles';

export const AnnouncementsTab = ({
  announcements,
  setShowAnnouncementModal,
  handleTogglePinAnnouncement,
  handleDeleteAnnouncement,
}) => {
  const { colors } = useTheme();

  return (
    <View>
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          OFFICIAL ANNOUNCEMENTS ({announcements.length})
        </Text>
        <TouchableOpacity
          style={[styles.addSmallBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowAnnouncementModal(true)}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={16} color="#FFF" />
          <Text style={styles.addSmallBtnText}>+ Post Notice</Text>
        </TouchableOpacity>
      </View>

      {announcements.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No announcements posted yet. Tap "+ Post Notice" to broadcast one.
          </Text>
        </View>
      ) : (
        announcements.map((ann) => (
          <View key={ann._id} style={[styles.announcementCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
            <View style={styles.announcementHeader}>
              <View style={{ flex: 1 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  {ann.isEmergency && (
                    <View style={styles.emergencyTag}>
                      <Text style={styles.emergencyTagText}>EMERGENCY</Text>
                    </View>
                  )}
                  {ann.isPinned && (
                    <View style={styles.pinnedTag}>
                      <Feather name="paperclip" size={12} color="#F59E0B" />
                      <Text style={styles.pinnedTagText}>PINNED</Text>
                    </View>
                  )}
                  <Text style={styles.annCategoryPill}>
                    {ann.category.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.annTitle, { color: colors.textPrimary }]}>
                  {ann.title}
                </Text>
              </View>
            </View>

            <Text style={[styles.annContent, { color: colors.textSecondary }]}>
              {ann.content}
            </Text>

            <View style={[styles.annFooter, { borderTopColor: colors.border }]}>
              <Text style={[styles.annDate, { color: colors.textMuted }]}>
                🕒 {new Date(ann.createdAt).toLocaleDateString()} •{' '}
                {ann.divisionId?.name
                  ? `Div ${ann.divisionId.name}`
                  : 'All Divisions'}
              </Text>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity
                  onPress={() => handleTogglePinAnnouncement(ann._id)}
                >
                  <Feather
                    name={ann.isPinned ? 'pin' : 'pin-outline'}
                    size={18}
                    color={ann.isPinned ? '#F59E0B' : colors.textSecondary}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteAnnouncement(ann._id)}
                >
                  <Feather name="trash-2" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))
      )}
    </View>
  );
};

export default AnnouncementsTab;
