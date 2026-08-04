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

export const ResourcesScreen = () => {
  const { isCRorLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Add Resource Modal
  const [showModal, setShowModal] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    category: 'pyq',
    link: '',
  });

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const res = await api.get('/resources');
      if (res.data.success) setResources(res.data.resources);
    } catch (err) {
      console.error('Error fetching resources:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateResource = async () => {
    if (!newResource.title || !newResource.link) {
      alert('Title and Resource Link are required');
      return;
    }
    try {
      const res = await api.post('/resources', newResource);
      if (res.data.success) {
        setShowModal(false);
        setNewResource({ title: '', description: '', category: 'pyq', link: '' });
        fetchResources();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to add resource');
    }
  };

  const categories = [
    { key: 'all', label: 'All Resources' },
    { key: 'pyq', label: '📄 University PYQs' },
    { key: 'book', label: '📚 Textbooks' },
    { key: 'lab_manual', label: '🧪 Lab Manuals' },
    { key: 'cheatsheet', label: '⚡ Cheat Sheets' },
    { key: 'video_playlist', label: '🎥 Playlists' },
  ];

  const filtered = resources.filter((r) => selectedCategory === 'all' || r.category === selectedCategory);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c.key}
              style={[styles.catPill, selectedCategory === c.key && styles.catPillActive]}
              onPress={() => setSelectedCategory(c.key)}
            >
              <Text style={[styles.catPillText, selectedCategory === c.key && styles.catPillTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {isCRorLR && (
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
            <Ionicons name="add-circle" size={18} color="#FFF" />
            <Text style={styles.addBtnText}>Add Resource</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {filtered.map((item) => (
            <GlassCard key={item._id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.catBadge}>
                  <Text style={styles.catBadgeText}>{item.category.replace('_', ' ').toUpperCase()}</Text>
                </View>
                <TouchableOpacity
                  style={styles.openBtn}
                  onPress={() => alert(`Opening resource link: ${item.link}`)}
                >
                  <Text style={styles.openBtnText}>Access Material</Text>
                  <Ionicons name="open-outline" size={14} color={colors.crSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.desc}>{item.description}</Text>

              <View style={styles.cardFooter}>
                <Text style={styles.author}>Uploaded by {item.uploadedBy?.name || 'CR/LR'}</Text>
              </View>
            </GlassCard>
          ))}
        </ScrollView>
      )}

      {/* ADD RESOURCE MODAL */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Curated Learning Resource</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Resource Title (e.g. DBMS 5 Years Solved PYQs)"
              placeholderTextColor={colors.textMuted}
              value={newResource.title}
              onChangeText={(t) => setNewResource({ ...newResource, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 70, textAlignVertical: 'top' }]}
              placeholder="Description / Recommended Chapters..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newResource.description}
              onChangeText={(t) => setNewResource({ ...newResource, description: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Drive / Web Link (URL)"
              placeholderTextColor={colors.textMuted}
              value={newResource.link}
              onChangeText={(t) => setNewResource({ ...newResource, link: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateResource}>
                <Text style={styles.saveBtnText}>Save Resource</Text>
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
  catScroll: {
    gap: 8,
    alignItems: 'center',
    marginBottom: 8,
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.crPrimary,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addBtnText: {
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
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  catBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  catBadgeText: {
    color: '#60A5FA',
    fontSize: 10,
    fontWeight: '800',
  },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  openBtnText: {
    color: colors.crSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  desc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  cardFooter: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  author: {
    fontSize: 11,
    color: colors.textMuted,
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

export default ResourcesScreen;
