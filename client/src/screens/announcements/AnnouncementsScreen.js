import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Switch,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Screen from '../../components/Screen';
import SkeletonLoader from '../../components/SkeletonLoader';
import OfflineState from '../../components/OfflineState';
import { useNetInfo } from '@react-native-community/netinfo';
import { useResponsiveLayout } from '../../utils/responsive';

export const AnnouncementsScreen = () => {
  const { isCRorLR, isLR, user, role, isSuperAdmin } = useAuth();
  const { colors } = useTheme();
  const netInfo = useNetInfo();
  const { isTabletOrLarger, numColumns } = useResponsiveLayout();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Compose Modal
  const [showModal, setShowModal] = useState(false);
  const [newNotice, setNewNotice] = useState({
    title: '',
    content: '',
    category: 'academic',
    isPinned: false,
    isEmergency: false,
    isGirlsOnly: false,
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      if (res.data.success) setAnnouncements(res.data.announcements);
    } catch (err) {
      console.error('Error fetching announcements:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async () => {
    if (!newNotice.title || !newNotice.content) {
      alert('Title and Content are required');
      return;
    }
    try {
      const res = await api.post('/announcements', newNotice);
      if (res.data.success) {
        setShowModal(false);
        setNewNotice({
          title: '',
          content: '',
          category: 'academic',
          isPinned: false,
          isEmergency: false,
          isGirlsOnly: false,
        });
        fetchAnnouncements();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to post announcement');
    }
  };

  const handleDeleteAnnouncement = (id) => {
    Alert.alert('Delete Notice', 'Are you sure you want to delete this notice? This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await api.delete(`/announcements/${id}`);
            if (res.data.success) {
              setAnnouncements(announcements.filter((a) => a._id !== id));
            }
          } catch (e) {
            alert(e.response?.data?.message || 'Failed to delete announcement');
          }
        },
      },
    ]);
  };

  const filtered = announcements.filter(
    (a) => selectedCategory === 'all' || a.category === selectedCategory
  );

  const categories = [
    { key: 'all', label: 'All Notices' },
    { key: 'exam', label: 'Exams' },
    { key: 'submission', label: 'Submissions' },
    { key: 'hackathon', label: 'Hackathons' },
    { key: 'workshop', label: 'Workshops' },
    { key: 'academic', label: 'Academic' },
  ];

  return (
    <Screen backgroundColor={colors.background}>
    <View style={styles.container}>
      {/* Header and Filter */}
      <View style={styles.topBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.catPill,
                { backgroundColor: selectedCategory === cat.key ? colors.primaryTint : colors.surface, borderColor: colors.border },
                selectedCategory === cat.key && { borderColor: 'transparent' },
              ]}
              onPress={() => setSelectedCategory(cat.key)}
            >
              <Text style={[styles.catPillText, { color: selectedCategory === cat.key ? colors.primary : colors.textSecondary }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

      </View>

      {/* List */}
      {netInfo.isConnected === false ? (
        <OfflineState message="Please check your network connection to view the latest notices." />
      ) : loading ? (
        <ScrollView contentContainerStyle={styles.listContent}>
          <View style={{
            flexDirection: isTabletOrLarger ? 'row' : 'column',
            flexWrap: 'wrap',
            marginHorizontal: isTabletOrLarger ? -8 : 0,
          }}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={{ width: isTabletOrLarger ? `${100 / (isTabletOrLarger ? (useWindowDimensions().width > 1024 ? 3 : 2) : 1)}%` : '100%', paddingHorizontal: isTabletOrLarger ? 8 : 0 }}>
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.cardHeader}>
                    <SkeletonLoader width={80} height={20} borderRadius={4} />
                    <SkeletonLoader width={60} height={14} borderRadius={4} />
                  </View>
                  <SkeletonLoader width="100%" height={24} borderRadius={4} style={{ marginVertical: 12 }} />
                  <SkeletonLoader width="100%" height={60} borderRadius={4} />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          <View style={{
            flexDirection: isTabletOrLarger ? 'row' : 'column',
            flexWrap: 'wrap',
            marginHorizontal: isTabletOrLarger ? -8 : 0,
          }}>
          {filtered.map((item) => (
            <View key={item._id} style={{ width: isTabletOrLarger ? `${100 / numColumns}%` : '100%', paddingHorizontal: isTabletOrLarger ? 8 : 0 }}>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
                item.isEmergency && { borderLeftColor: colors.danger, borderLeftWidth: 3 },
                item.isGirlsOnly && { borderLeftColor: colors.primary, borderLeftWidth: 3 },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  {item.isPinned && (
                    <View style={styles.pinnedPill}>
                      <Feather name="paperclip" size={12} color={colors.warning} />
                      <Text style={[styles.pinnedText, { color: colors.warning }]}>Pinned</Text>
                    </View>
                  )}
                  {item.isEmergency && (
                    <View style={styles.emergencyPill}>
                      <Feather name="alert-triangle" size={12} color={colors.danger} />
                      <Text style={[styles.emergencyText, { color: colors.danger }]}>Urgent</Text>
                    </View>
                  )}
                  {item.isGirlsOnly && (
                    <View style={styles.girlsOnlyPill}>
                      <Feather name="lock" size={12} color={colors.primary} />
                      <Text style={[styles.girlsOnlyText, { color: colors.primary }]}>Girls-Only</Text>
                    </View>
                  )}
                </View>
              </View>

              <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
              <Text style={[styles.content, { color: colors.textSecondary }]}>{item.content}</Text>

              <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.authorText}>
                    {item.createdBy?.name || 'CR'}
                  </Text>
                  <Text style={{ color: colors.textMuted, fontSize: 11 }}>•</Text>
                  <Text style={[styles.dateText, { color: colors.textMuted }]}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    }) : 'Just now'}
                  </Text>
                </View>
                
                {(isSuperAdmin || (user && item.createdBy && item.createdBy._id === user._id)) && (
                  <TouchableOpacity
                    onPress={() => handleDeleteAnnouncement(item._id)}
                    style={{ padding: 4 }}
                  >
                    <Feather name="trash-2" size={16} color={colors.danger} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
            </View>
          ))}
          </View>
        </ScrollView>
      )}

      {isCRorLR && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={() => setShowModal(true)}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={24} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* Compose Announcement Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Create Notice</Text>
            
            <Text style={[styles.label, { color: colors.textPrimary }]}>Title</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="E.g. Mid-term Exam Schedule"
              placeholderTextColor={colors.textMuted}
              value={newNotice.title}
              onChangeText={(t) => setNewNotice({ ...newNotice, title: t })}
            />
            
            <Text style={[styles.label, { color: colors.textPrimary }]}>Description</Text>
            <TextInput
              style={[styles.modalInput, { height: 100, textAlignVertical: 'top', backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Provide details..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newNotice.content}
              onChangeText={(t) => setNewNotice({ ...newNotice, content: t })}
            />

            <Text style={[styles.label, { color: colors.textPrimary }]}>Category</Text>
            <View style={styles.modalCategoryRow}>
              {['academic', 'exam', 'submission', 'hackathon', 'workshop'].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.modalCatBtn,
                    { backgroundColor: colors.background, borderColor: colors.border },
                    newNotice.category === c && { backgroundColor: colors.primaryTint, borderColor: 'transparent' }
                  ]}
                  onPress={() => setNewNotice({ ...newNotice, category: c })}
                >
                  <Text style={[styles.modalCatText, { color: newNotice.category === c ? colors.primary : colors.textSecondary }]}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: colors.textPrimary }]}>Pin to top</Text>
              <Switch
                value={newNotice.isPinned}
                onValueChange={(val) => setNewNotice({ ...newNotice, isPinned: val })}
                thumbColor={newNotice.isPinned ? colors.primary : '#EAEAEA'}
                trackColor={{ true: colors.primaryTint, false: colors.border }}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: colors.danger }]}>Mark as urgent</Text>
              <Switch
                value={newNotice.isEmergency}
                onValueChange={(val) => setNewNotice({ ...newNotice, isEmergency: val })}
                thumbColor={newNotice.isEmergency ? colors.danger : '#EAEAEA'}
                trackColor={{ true: colors.dangerTint, false: colors.border }}
              />
            </View>

            {isLR && (
              <View style={styles.switchRow}>
                <Text style={[styles.switchLabel, { color: colors.primary }]}>Girls-Only Notice</Text>
                <Switch
                  value={newNotice.isGirlsOnly}
                  onValueChange={(val) => setNewNotice({ ...newNotice, isGirlsOnly: val })}
                  thumbColor={newNotice.isGirlsOnly ? colors.primary : '#EAEAEA'}
                  trackColor={{ true: colors.primaryTint, false: colors.border }}
                />
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleCreateAnnouncement}>
                <Text style={styles.saveBtnText}>Publish</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => setShowModal(false)}>
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    padding: 16,
    paddingBottom: 8,
  },
  categoriesScroll: {
    gap: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  catPillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  composeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  composeBtnText: {
    color: '#FFF',
    fontWeight: '500',
    fontSize: 14,
    marginLeft: 6,
  },
  listContent: {
    padding: 8,
    paddingBottom: 40,
  },
  card: {
    padding: 12,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  pinnedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pinnedText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emergencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emergencyText: {
    fontSize: 12,
    fontWeight: '500',
  },
  girlsOnlyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  girlsOnlyText: {
    fontSize: 12,
    fontWeight: '500',
  },
  catTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  catTagText: {
    fontSize: 11,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 11,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 4,
  },
  content: {
    fontSize: 13,
    lineHeight: 20,
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorText: {
    fontSize: 11,
    color: '#71717A',
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  center: {
    padding: 40,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(24, 24, 27, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  modalInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 16,
  },
  modalCategoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  modalCatBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  modalCatText: {
    fontSize: 13,
    fontWeight: '500',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '500',
    fontSize: 14,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelBtnText: {
    fontWeight: '500',
    fontSize: 14,
  },
});

export default AnnouncementsScreen;
