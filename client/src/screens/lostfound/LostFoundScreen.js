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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';

export const LostFoundScreen = () => {
  const { user } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all'); // all, lost, found

  // Report Modal
  const [showReportModal, setShowReportModal] = useState(false);
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    type: 'lost',
    category: 'electronics',
    location: '',
    contactInfo: '',
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/lost-found');
      if (res.data.success) setItems(res.data.items);
    } catch (err) {
      console.error('Error fetching lost & found items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateItem = async () => {
    if (!newItem.title || !newItem.location) {
      alert('Title and Location are required');
      return;
    }
    try {
      const res = await api.post('/lost-found', newItem);
      if (res.data.success) {
        setShowReportModal(false);
        setNewItem({
          title: '',
          description: '',
          type: 'lost',
          category: 'electronics',
          location: '',
          contactInfo: '',
        });
        fetchItems();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to report item');
    }
  };

  const handleResolveItem = async (itemId) => {
    try {
      const res = await api.patch(`/lost-found/${itemId}/resolve`, {});
      if (res.data.success) fetchItems();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to resolve item');
    }
  };

  const filtered = items.filter((i) => typeFilter === 'all' || i.type === typeFilter);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Filter and Report Action */}
      <View style={styles.topBar}>
        <View style={styles.filterRow}>
          {['all', 'lost', 'found'].map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterBtn, typeFilter === f && styles.filterBtnActive]}
              onPress={() => setTypeFilter(f)}
            >
              <Text style={[styles.filterBtnText, typeFilter === f && styles.filterBtnTextActive]}>
                {f.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.reportBtn} onPress={() => setShowReportModal(true)}>
          <Ionicons name="add-circle" size={18} color="#FFF" />
          <Text style={styles.reportBtnText}>Report Item</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {filtered.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="search-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No lost or found items reported currently.</Text>
            </View>
          ) : (
            filtered.map((item) => {
              const isLost = item.type === 'lost';
              const isResolved = item.status === 'resolved' || item.status === 'claimed';
              const isOwner = item.reportedBy?._id === user?._id;

              return (
                <GlassCard key={item._id} style={[styles.card, isResolved && styles.cardResolved]}>
                  <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <View style={[styles.typePill, isLost ? styles.typeLost : styles.typeFound]}>
                        <Text style={[styles.typePillText, isLost ? { color: '#F87171' } : { color: '#34D399' }]}>
                          {item.type.toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.catTag}>
                        <Text style={styles.catTagText}>{item.category.toUpperCase()}</Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        isResolved ? { backgroundColor: 'rgba(16, 185, 129, 0.2)' } : { backgroundColor: '#0F172A' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          isResolved ? { color: '#34D399' } : { color: colors.textSecondary },
                        ]}
                      >
                        {item.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.description}>{item.description}</Text>

                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="location-outline" size={14} color={colors.crSecondary} />
                      <Text style={styles.metaText}>Location: {item.location}</Text>
                    </View>
                    {item.contactInfo ? (
                      <View style={styles.metaItem}>
                        <Ionicons name="call-outline" size={14} color={colors.studentPrimary} />
                        <Text style={styles.metaText}>Contact: {item.contactInfo}</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.reportedBy}>
                      Reported by {item.reportedBy?.name || 'Student'} ({item.reportedBy?.rollNo || 'Roll'})
                    </Text>

                    {!isResolved && (
                      <TouchableOpacity
                        style={styles.resolveBtn}
                        onPress={() => handleResolveItem(item._id)}
                      >
                        <Ionicons name="checkmark-done" size={14} color="#FFF" style={{ marginRight: 4 }} />
                        <Text style={styles.resolveBtnText}>
                          {isLost ? 'Mark as Found' : 'Mark as Claimed'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </GlassCard>
              );
            })
          )}
        </ScrollView>
      )}

      {/* REPORT MODAL */}
      <Modal visible={showReportModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Report Lost or Found Item</Text>

            {/* Type selector */}
            <View style={styles.typeSelectRow}>
              <TouchableOpacity
                style={[styles.typeSelectBtn, newItem.type === 'lost' && styles.typeLostActive]}
                onPress={() => setNewItem({ ...newItem, type: 'lost' })}
              >
                <Text style={styles.typeSelectText}>🔍 Lost Item</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeSelectBtn, newItem.type === 'found' && styles.typeFoundActive]}
                onPress={() => setNewItem({ ...newItem, type: 'found' })}
              >
                <Text style={styles.typeSelectText}>🎁 Found Item</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Item Title (e.g. Casio fx-991EX Scientific Calculator)"
              placeholderTextColor={colors.textMuted}
              value={newItem.title}
              onChangeText={(t) => setNewItem({ ...newItem, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 70, textAlignVertical: 'top' }]}
              placeholder="Description & distinctive marks..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newItem.description}
              onChangeText={(t) => setNewItem({ ...newItem, description: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Location (e.g. Room 402 / Library 2nd Floor)"
              placeholderTextColor={colors.textMuted}
              value={newItem.location}
              onChangeText={(t) => setNewItem({ ...newItem, location: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Contact Info / WhatsApp (Optional)"
              placeholderTextColor={colors.textMuted}
              value={newItem.contactInfo}
              onChangeText={(t) => setNewItem({ ...newItem, contactInfo: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateItem}>
                <Text style={styles.saveBtnText}>Submit Report</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowReportModal(false)}>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    backgroundColor: colors.cardSolid,
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  filterBtnActive: {
    backgroundColor: colors.crPrimary,
  },
  filterBtnText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  filterBtnTextActive: {
    color: '#FFF',
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crPrimary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  reportBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    marginBottom: 12,
  },
  cardResolved: {
    opacity: 0.7,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeLost: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  typeFound: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  typePillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  catTag: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  catTagText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  metaRow: {
    gap: 4,
    marginVertical: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  reportedBy: {
    fontSize: 11,
    color: colors.textMuted,
  },
  resolveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  resolveBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  typeSelectRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  typeSelectBtn: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeLostActive: {
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
    borderColor: '#EF4444',
  },
  typeFoundActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.3)',
    borderColor: '#10B981',
  },
  typeSelectText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  modalInput: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.crPrimary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
  center: {
    padding: 40,
    alignItems: 'center',
  },
});

export default LostFoundScreen;
