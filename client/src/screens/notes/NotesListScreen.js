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
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';

export const NotesListScreen = ({ navigation }) => {
  const { user, isCRorLR } = useAuth();
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedUnit, setSelectedUnit] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Upload Modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newNote, setNewNote] = useState({
    title: '',
    description: '',
    subjectId: '',
    unit: 1,
    fileType: 'pdf',
    tags: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [notesRes, subjRes] = await Promise.all([
        api.get('/notes'),
        api.get('/notes/subjects'),
      ]);

      if (notesRes.data.success) setNotes(notesRes.data.notes);
      if (subjRes.data.success) {
        setSubjects(subjRes.data.subjects);
        if (subjRes.data.subjects.length > 0) {
          setNewNote((n) => ({ ...n, subjectId: subjRes.data.subjects[0]._id }));
        }
      }
    } catch (err) {
      console.error('Error fetching notes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadNote = async () => {
    if (!newNote.title || !newNote.subjectId) {
      alert('Title and Subject are required');
      return;
    }

    try {
      const res = await api.post('/notes', {
        ...newNote,
        semester: user?.semester || 4,
        tags: newNote.tags.split(',').map((t) => t.trim()).filter(Boolean),
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileSize: '3.5 MB',
      });

      if (res.data.success) {
        setShowUploadModal(false);
        setNewNote({ title: '', description: '', subjectId: subjects[0]?._id || '', unit: 1, fileType: 'pdf', tags: '' });
        fetchData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to upload note');
    }
  };

  const filteredNotes = notes.filter((n) => {
    const matchSubj = selectedSubject === 'all' || n.subjectId?._id === selectedSubject;
    const matchUnit = selectedUnit === 'all' || n.unit === Number(selectedUnit);
    const matchSearch =
      searchQuery === '' ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchSubj && matchUnit && matchSearch;
  });

  return (
    <View style={styles.container}>
      <View style={styles.searchBarRow}
      >
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes by topic or tag..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        {isCRorLR && (
          <TouchableOpacity style={styles.uploadBtn} onPress={() => setShowUploadModal(true)}>
            <Ionicons name="cloud-upload-outline" size={18} color="#FFF" />
            <Text style={styles.uploadBtnText}>Upload</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Subject Filter Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterPill, selectedSubject === 'all' && styles.filterPillActive]}
          onPress={() => setSelectedSubject('all')}
        >
          <Text style={[styles.filterPillText, selectedSubject === 'all' && styles.filterPillTextActive]}>
            All Subjects
          </Text>
        </TouchableOpacity>
        {subjects.map((sub) => (
          <TouchableOpacity
            key={sub._id}
            style={[styles.filterPill, selectedSubject === sub._id && styles.filterPillActive]}
            onPress={() => setSelectedSubject(sub._id)}
          >
            <Text style={[styles.filterPillText, selectedSubject === sub._id && styles.filterPillTextActive]}>
              {sub.code}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Unit Filter Bar */}
      <View style={styles.unitBar}>
        <Text style={styles.unitBarLabel}>FILTER UNIT:</Text>
        {['all', '1', '2', '3', '4', '5'].map((u) => (
          <TouchableOpacity
            key={u}
            style={[styles.unitBtn, selectedUnit === u && styles.unitBtnActive]}
            onPress={() => setSelectedUnit(u)}
          >
            <Text style={[styles.unitBtnText, selectedUnit === u && styles.unitBtnTextActive]}>
              {u === 'all' ? 'All' : `Unit ${u}`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Notes List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {filteredNotes.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="document-text-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No notes found for selected filters.</Text>
            </View>
          ) : (
            filteredNotes.map((note) => (
              <GlassCard key={note._id} style={styles.noteCard}>
                <View style={styles.noteHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <View style={styles.unitTag}>
                        <Text style={styles.unitTagText}>Unit {note.unit}</Text>
                      </View>
                      <View style={styles.subjectTag}>
                        <Text style={styles.subjectTagText}>{note.subjectId?.code || 'CS'}</Text>
                      </View>
                      {note.status === 'approved' && (
                        <View style={styles.approvedTag}>
                          <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                          <Text style={styles.approvedTagText}>CR Verified</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.noteTitle}>{note.title}</Text>
                  </View>
                  <View style={styles.fileTypeBadge}>
                    <Text style={styles.fileTypeText}>{note.fileType.toUpperCase()}</Text>
                  </View>
                </View>

                {note.description ? <Text style={styles.noteDesc}>{note.description}</Text> : null}

                {/* Tags */}
                {note.tags?.length > 0 && (
                  <View style={styles.tagsRow}>
                    {note.tags.map((t, idx) => (
                      <Text key={idx} style={styles.tagText}>
                        #{t}
                      </Text>
                    ))}
                  </View>
                )}

                <View style={styles.noteFooter}>
                  <Text style={styles.metaText}>
                    By {note.uploadedBy?.name || 'CR'} • {note.fileSize || '3 MB'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {isCRorLR && (
                      <TouchableOpacity
                        style={[styles.downloadBtn, { backgroundColor: colors.danger + '30' }]}
                        onPress={async () => {
                          try {
                            await api.delete(`/notes/${note._id}`);
                            fetchData();
                          } catch (e) {
                            alert(e.response?.data?.message || 'Failed to delete');
                          }
                        }}
                      >
                        <Ionicons name="trash-outline" size={14} color={colors.danger} />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={styles.downloadBtn}
                      onPress={() => alert(`Downloading note: ${note.title}`)}
                    >
                      <Ionicons name="download-outline" size={16} color="#FFF" style={{ marginRight: 4 }} />
                      <Text style={styles.downloadBtnText}>Download ({note.downloadsCount || 0})</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </GlassCard>
            ))
          )}
        </ScrollView>
      )}

      {/* Upload Note Modal */}
      <Modal visible={showUploadModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Upload Unit Study Notes</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Note Title (e.g. B-Trees & Red-Black Trees Guide)"
              placeholderTextColor={colors.textMuted}
              value={newNote.title}
              onChangeText={(t) => setNewNote({ ...newNote, title: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Description / Key topics covered"
              placeholderTextColor={colors.textMuted}
              value={newNote.description}
              onChangeText={(t) => setNewNote({ ...newNote, description: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Unit Number (1 to 5)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(newNote.unit)}
              onChangeText={(t) => setNewNote({ ...newNote, unit: Number(t) || 1 })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Tags separated by commas (e.g. Trees, Algorithms, Midterm)"
              placeholderTextColor={colors.textMuted}
              value={newNote.tags}
              onChangeText={(t) => setNewNote({ ...newNote, tags: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleUploadNote}>
                <Text style={styles.saveBtnText}>Publish Note</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowUploadModal(false)}>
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
  searchBarRow: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 8,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardSolid,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 10,
    fontSize: 13,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crPrimary,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  uploadBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  filterScroll: {
    maxHeight: 44,
    paddingHorizontal: 16,
  },
  filterContainer: {
    gap: 8,
    alignItems: 'center',
  },
  filterPill: {
    backgroundColor: colors.cardSolid,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.crPrimary,
    borderColor: colors.crSecondary,
  },
  filterPillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterPillTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  unitBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  unitBarLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    marginRight: 4,
  },
  unitBtn: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  unitBtnActive: {
    backgroundColor: colors.crSecondary,
    borderColor: colors.crSecondary,
  },
  unitBtnText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  unitBtnTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  noteCard: {
    padding: 16,
    marginBottom: 12,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  unitTag: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unitTagText: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '700',
  },
  subjectTag: {
    backgroundColor: 'rgba(6, 182, 212, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  subjectTagText: {
    color: '#22D3EE',
    fontSize: 10,
    fontWeight: '700',
  },
  approvedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 3,
  },
  approvedTagText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '700',
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 4,
  },
  fileTypeBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fileTypeText: {
    color: '#F87171',
    fontSize: 10,
    fontWeight: '800',
  },
  noteDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
    lineHeight: 18,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tagText: {
    fontSize: 11,
    color: colors.studentPrimary,
    fontWeight: '500',
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  metaText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crSecondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  downloadBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: 13,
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
    marginBottom: 12,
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
    marginBottom: 10,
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

export default NotesListScreen;
