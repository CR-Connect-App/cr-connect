import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';

export const AnnouncementsScreen = () => {
  const { isCRorLR, isLR, user, role, isSuperAdmin } = useAuth();
  const { colors, isDarkMode } = useTheme();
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
    { key: 'exam', label: '📝 Exams' },
    { key: 'submission', label: '⏳ Submissions' },
    { key: 'hackathon', label: '🚀 Hackathons' },
    { key: 'workshop', label: '💡 Workshops' },
    { key: 'academic', label: '🎓 Academic' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header and Filter */}
      <View style={styles.topBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[styles.catPill, selectedCategory === cat.key && styles.catPillActive]}
              onPress={() => setSelectedCategory(cat.key)}
            >
              <Text style={[styles.catPillText, selectedCategory === cat.key && styles.catPillTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {isCRorLR && (
          <TouchableOpacity style={styles.composeBtn} onPress={() => setShowModal(true)}>
            <Ionicons name="megaphone-outline" size={18} color="#FFF" />
            <Text style={styles.composeBtnText}>Post Notice</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {filtered.map((item) => (
            <GlassCard
              key={item._id}
              style={[
                styles.card,
                item.isEmergency && styles.emergencyCard,
                item.isGirlsOnly && styles.girlsOnlyCard,
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                  {item.isPinned && (
                    <View style={styles.pinnedPill}>
                      <Ionicons name="pin" size={11} color="#F59E0B" />
                      <Text style={styles.pinnedText}>PINNED</Text>
                    </View>
                  )}
                  {item.isEmergency && (
                    <View style={styles.emergencyPill}>
                      <Ionicons name="alert-circle" size={11} color="#EF4444" />
                      <Text style={styles.emergencyText}>URGENT</Text>
                    </View>
                  )}
                  {item.isGirlsOnly && (
                    <View style={styles.girlsOnlyPill}>
                      <Ionicons name="flower" size={11} color="#EC4899" />
                      <Text style={styles.girlsOnlyText}>GIRLS-ONLY (LR)</Text>
                    </View>
                  )}
                  <View style={styles.catTag}>
                    <Text style={styles.catTagText}>{item.category?.toUpperCase() || 'NOTICE'}</Text>
                  </View>
                </View>
                <Text style={styles.dateText}>
                  {new Date(item.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>

              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.content}>{item.content}</Text>

              <View style={styles.cardFooter}>
                <Text style={styles.authorText}>
                  Broadcast by <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{item.createdBy?.name || 'CR/LR'}</Text> ({item.createdBy?.role?.toUpperCase() || 'CR'})
                </Text>
                
                {(isSuperAdmin || (user && item.createdBy && item.createdBy._id === user._id)) && (
                  <TouchableOpacity
                    onPress={() => handleDeleteAnnouncement(item._id)}
                    style={{ padding: 4 }}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                )}
              </View>
            </GlassCard>
          ))}
        </ScrollView>
      )}

      {/* Compose Announcement Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>📢 Broadcast New Notice</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Announcement Title"
              placeholderTextColor={colors.textMuted}
              value={newNotice.title}
              onChangeText={(t) => setNewNotice({ ...newNotice, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 100, textAlignVertical: 'top' }]}
              placeholder="Notice description and instructions..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newNotice.content}
              onChangeText={(t) => setNewNotice({ ...newNotice, content: t })}
            />

            {/* Category selection */}
            <View style={styles.modalCategoryRow}>
              {['academic', 'exam', 'submission', 'hackathon', 'workshop'].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.modalCatBtn, newNotice.category === c && styles.modalCatBtnActive]}
                  onPress={() => setNewNotice({ ...newNotice, category: c })}
                >
                  <Text style={[styles.modalCatText, newNotice.category === c && { color: '#FFF' }]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Toggles */}
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>📌 Pin to top of Division</Text>
              <Switch
                value={newNotice.isPinned}
                onValueChange={(val) => setNewNotice({ ...newNotice, isPinned: val })}
                thumbColor={newNotice.isPinned ? colors.warning : '#64748B'}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>🚨 Emergency Alert Broadcast</Text>
              <Switch
                value={newNotice.isEmergency}
                onValueChange={(val) => setNewNotice({ ...newNotice, isEmergency: val })}
                thumbColor={newNotice.isEmergency ? colors.danger : '#64748B'}
              />
            </View>

            {isLR && (
              <View style={styles.switchRow}>
                <Text style={[styles.switchLabel, { color: '#F472B6' }]}>🌸 Girls-Only Notice (LR Exclusive)</Text>
                <Switch
                  value={newNotice.isGirlsOnly}
                  onValueChange={(val) => setNewNotice({ ...newNotice, isGirlsOnly: val })}
                  thumbColor={newNotice.isGirlsOnly ? colors.lrPrimary : '#64748B'}
                />
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateAnnouncement}>
                <Text style={styles.saveBtnText}>Publish Broadcast</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    padding: 16,
    paddingBottom: 8,
  },
  categoriesScroll: {
    gap: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  catPill: {
    backgroundColor: colors.cardSolid,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catPillActive: {
    backgroundColor: colors.crPrimary,
    borderColor: colors.crSecondary,
  },
  catPillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  catPillTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  composeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.crPrimary,
    paddingVertical: 10,
    borderRadius: 10,
  },
  composeBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    marginBottom: 14,
    borderRadius: 20,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  emergencyCard: {
    borderLeftColor: colors.danger,
    backgroundColor: 'rgba(229, 72, 77, 0.08)',
  },
  girlsOnlyCard: {
    borderLeftColor: colors.lrPrimary,
    backgroundColor: 'rgba(239, 111, 160, 0.08)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  pinnedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(231, 162, 58, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 3,
  },
  pinnedText: {
    color: '#E7A23A',
    fontSize: 10,
    fontWeight: '800',
  },
  emergencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(229, 72, 77, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 3,
  },
  emergencyText: {
    color: '#E5484D',
    fontSize: 10,
    fontWeight: '800',
  },
  girlsOnlyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(219, 39, 119, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 3,
  },
  girlsOnlyText: {
    color: colors.lrPrimary,
    fontSize: 10,
    fontWeight: '800',
  },
  catTag: {
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catTagText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 4,
    marginBottom: 6,
  },
  content: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  authorText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  center: {
    padding: 40,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    padding: 20,
    borderRadius: 24,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  modalInput: {
    backgroundColor: colors.cardSecondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 10,
  },
  modalCategoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  modalCatBtn: {
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalCatBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modalCatText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  switchLabel: {
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: colors.cardSecondary,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
});

export default AnnouncementsScreen;
