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
  Linking,
  Alert,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import api, { SERVER_URL } from '../../services/api';
import { triggerHaptic } from '../../services/haptics';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import Screen from '../../components/Screen';
import { useResponsiveLayout } from '../../utils/responsive';

const CATEGORIES = [
  { id: 'all', label: 'All Resources', icon: 'layers-outline' },
  { id: 'notes', label: 'Unit Notes 📖', icon: 'book-outline' },
  { id: 'pyq', label: 'PYQ / Question Bank 📝', icon: 'document-text-outline' },
  { id: 'syllabus', label: 'Syllabus 📋', icon: 'list-outline' },
  { id: 'lab', label: 'Lab Manual 🧪', icon: 'flask-outline' },
];

export const NotesListScreen = () => {
  const { user, isCRorLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isTabletOrLarger, numColumns } = useResponsiveLayout();

  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedUnit, setSelectedUnit] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Upload Modal & Document Picker State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [newNote, setNewNote] = useState({
    title: '',
    description: '',
    subjectId: '',
    unit: 1,
    category: 'notes',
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
        if (subjRes.data.subjects.length > 0 && !newNote.subjectId) {
          setNewNote((n) => ({ ...n, subjectId: subjRes.data.subjects[0]._id }));
        }
      }
    } catch (err) {
      console.error('Error fetching notes:', err);
    } finally {
      setLoading(false);
    }
  };

  // 📂 Pick file from phone storage
  const handlePickDocument = async () => {
    triggerHaptic('light');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-powerpoint',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'image/*',
          'application/zip',
          '*/*',
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setSelectedFile(file);

        // Auto-fill title if empty
        if (!newNote.title) {
          const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_|-]/g, ' ');
          setNewNote((prev) => ({ ...prev, title: cleanName }));
        }
      }
    } catch (err) {
      Alert.alert('File Picker Error', err.message || 'Could not pick file');
    }
  };

  // ☁️ Upload file to Supabase via backend multipart route
  const handleUploadNote = async () => {
    triggerHaptic('medium');
    if (!newNote.title.trim()) {
      Alert.alert('Required', 'Please enter a title for the document');
      return;
    }
    if (!newNote.subjectId) {
      Alert.alert('Required', 'Please select a subject');
      return;
    }
    if (!selectedFile) {
      Alert.alert('Required', 'Please choose a document/file to upload');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', newNote.title.trim());
      formData.append('description', newNote.description.trim());
      formData.append('subjectId', newNote.subjectId);
      formData.append('unit', String(newNote.unit));
      formData.append('semester', String(user?.semester || 4));
      formData.append('category', newNote.category);
      formData.append('tags', newNote.tags);

      // Append file
      const fileExt = (selectedFile.name.split('.').pop() || 'pdf').toLowerCase();
      formData.append('fileType', fileExt);
      formData.append('file', {
        uri: selectedFile.uri,
        name: selectedFile.name,
        type: selectedFile.mimeType || 'application/octet-stream',
      });

      const res = await api.post('/notes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        Alert.alert('Success 🎉', 'Document uploaded to Supabase Storage and published to division!');
        setShowUploadModal(false);
        setSelectedFile(null);
        setNewNote({
          title: '',
          description: '',
          subjectId: subjects[0]?._id || '',
          unit: 1,
          category: 'notes',
          tags: '',
        });
        fetchData();
      }
    } catch (e) {
      Alert.alert('Upload Failed', e.response?.data?.message || e.message || 'Error uploading document to Supabase');
    } finally {
      setUploading(false);
    }
  };

  // ⬇️ Handle Download / View
  const handleDownload = async (note) => {
    triggerHaptic('success');
    try {
      await api.post(`/notes/${note._id}/download`);
    } catch (e) {}

    const url = note.fileUrl.startsWith('http') ? note.fileUrl : `${SERVER_URL}${note.fileUrl}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Download Error', 'Could not open document link: ' + url);
    });
  };

  // ⭐ Toggle Bookmark
  const handleToggleBookmark = async (noteId) => {
    triggerHaptic('light');
    try {
      const res = await api.post('/notes/bookmark', { itemId: noteId, itemType: 'note' });
      if (res.data.success) {
        setNotes((prev) =>
          prev.map((n) => (n._id === noteId ? { ...n, isBookmarked: !n.isBookmarked } : n))
        );
      }
    } catch (e) {
      console.error('Bookmark error:', e);
    }
  };

  // 🗑️ Delete Note (CR/LR)
  const handleDeleteNote = (note) => {
    Alert.alert(
      'Delete Document',
      `Are you sure you want to remove "${note.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/notes/${note._id}`);
              fetchData();
            } catch (e) {
              Alert.alert('Error', e.response?.data?.message || 'Failed to delete note');
            }
          },
        },
      ]
    );
  };

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    const matchSubj = selectedSubject === 'all' || n.subjectId?._id === selectedSubject;
    const matchUnit = selectedUnit === 'all' || n.unit === Number(selectedUnit);
    const matchCat =
      selectedCategory === 'all' ||
      (n.tags && n.tags.includes(selectedCategory)) ||
      (n.category && n.category === selectedCategory);
    const matchSearch =
      searchQuery === '' ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.description && n.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (n.tags && n.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchSubj && matchUnit && matchCat && matchSearch;
  });

  return (
    <Screen backgroundColor={colors.background}>
    <View style={styles.container}>
      {/* Search & Upload Action Bar */}
      <View style={styles.searchBarRow}>
        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Feather name="search" size={18} color={colors.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search notes, PYQs, topics, tags..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Feather name="x-circle" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
        {isCRorLR && (
          <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: colors.primary }]} onPress={() => setShowUploadModal(true)} activeOpacity={0.8}>
            <Feather name="upload-cloud" size={18} color="#FFF" />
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
            All Subjects ({notes.length})
          </Text>
        </TouchableOpacity>
        {subjects.map((sub) => {
          const count = notes.filter((n) => n.subjectId?._id === sub._id).length;
          return (
            <TouchableOpacity
              key={sub._id}
              style={[styles.filterPill, selectedSubject === sub._id && styles.filterPillActive]}
              onPress={() => setSelectedSubject(sub._id)}
            >
              <Text style={[styles.filterPillText, selectedSubject === sub._id && styles.filterPillTextActive]}>
                {sub.code} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Unit Selector Bar */}
      <View style={styles.unitBar}>
        <Text style={styles.unitBarLabel}>UNIT:</Text>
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

      {/* Resource Category Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={styles.catContainer}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.catChip, { backgroundColor: colors.surface, borderColor: colors.border }, selectedCategory === cat.id && { backgroundColor: colors.primaryTint, borderColor: 'transparent' }]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <Feather
              name={cat.icon.replace('-outline', '').replace('document-text', 'file-text').replace('book', 'book-open').replace('flask', 'box')}
              size={13}
              color={selectedCategory === cat.id ? colors.primary : colors.textSecondary}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.catChipText, { color: selectedCategory === cat.id ? colors.primary : colors.textSecondary }]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Notes List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.crSecondary} />
          <Text style={styles.loadingText}>Loading verified academic resources from CR/LR...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {filteredNotes.length === 0 ? (
            <View style={styles.emptyBox}>
              <View style={[styles.emptyIconContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Feather name="file-text" size={32} color={colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Resources Found</Text>
              <Text style={styles.emptyText}>
                {isCRorLR
                  ? 'No documents uploaded for this filter. Tap "+ Upload" to add study materials.'
                  : 'Your Class Representative (CR/LR) has not uploaded notes for this unit yet.'}
              </Text>
              {isCRorLR && (
                <TouchableOpacity style={[styles.emptyUploadBtn, { backgroundColor: colors.primary }]} onPress={() => setShowUploadModal(true)}>
                  <Feather name="upload-cloud" size={16} color="#FFF" style={{ marginRight: 6 }} />
                  <Text style={styles.emptyUploadBtnText}>Upload First Document</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={{
              flexDirection: isTabletOrLarger ? 'row' : 'column',
              flexWrap: 'wrap',
              marginHorizontal: isTabletOrLarger ? -8 : 0,
            }}>
            {filteredNotes.map((note) => {
              const ext = note.fileType ? note.fileType.toUpperCase() : 'PDF';
              return (
                <View key={note._id} style={{ width: isTabletOrLarger ? `${100 / numColumns}%` : '100%', paddingHorizontal: isTabletOrLarger ? 8 : 0 }}>
                <View style={[styles.noteCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  {/* Card Top Header */}
                  <View style={styles.noteHeader}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <View style={[styles.subjectTag, { backgroundColor: colors.background }]}>
                          <Text style={[styles.subjectTagText, { color: colors.textSecondary }]}>{note.subjectId?.code || 'CS'}</Text>
                        </View>
                        <View style={[styles.unitTag, { backgroundColor: colors.background }]}>
                          <Text style={[styles.unitTagText, { color: colors.textSecondary }]}>Unit {note.unit}</Text>
                        </View>
                        {note.status === 'approved' && (
                          <View style={styles.approvedTag}>
                            <Feather name="check-circle" size={12} color={colors.success} />
                            <Text style={[styles.approvedTagText, { color: colors.success }]}>Verified by CR</Text>
                          </View>
                        )}
                        {note.isPinned && (
                          <View style={styles.pinnedTag}>
                            <Feather name="paperclip" size={11} color={colors.warning} />
                            <Text style={[styles.pinnedTagText, { color: colors.warning }]}>Pinned</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.noteTitle}>{note.title}</Text>
                    </View>

                    {/* File Format Badge & Bookmark */}
                    <View style={{ alignItems: 'flex-end', gap: 8 }}>
                      <View style={styles.fileTypeBadge}>
                        <Feather
                          name={ext === 'PDF' ? 'file-text' : ext.includes('DOC') ? 'file' : 'folder'}
                          size={12}
                          color={colors.danger}
                          style={{ marginRight: 3 }}
                        />
                        <Text style={[styles.fileTypeText, { color: colors.danger }]}>{ext}</Text>
                      </View>
                      <TouchableOpacity onPress={() => handleToggleBookmark(note._id)}>
                        <Feather
                          name="bookmark"
                          size={18}
                          color={note.isBookmarked ? colors.primary : colors.textMuted}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {note.description ? <Text style={styles.noteDesc}>{note.description}</Text> : null}

                  {/* Tags */}
                  {note.tags?.length > 0 && (
                    <View style={styles.tagsRow}>
                      {note.tags.map((t, idx) => (
                        <View key={idx} style={styles.tagBadge}>
                          <Text style={styles.tagText}>#{t}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Card Footer with Details & Actions */}
                  <View style={styles.noteFooter}>
                    <View>
                      <Text style={styles.metaText}>
                        Uploaded by <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{note.uploadedBy?.name || 'CR'}</Text>
                      </Text>
                      <Text style={styles.subMetaText}>
                        {note.fileSize || 'Cloud Storage'} • {new Date(note.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </Text>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      {isCRorLR && (
                        <TouchableOpacity
                          style={[styles.actionIconBtn, { borderColor: colors.border }]}
                          onPress={() => handleDeleteNote(note)}
                        >
                          <Feather name="trash-2" size={16} color={colors.danger} />
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={[styles.downloadBtn, { backgroundColor: colors.primary }]}
                        onPress={() => handleDownload(note)}
                        activeOpacity={0.8}
                      >
                        <Feather name="download-cloud" size={15} color="#FFF" style={{ marginRight: 5 }} />
                        <Text style={styles.downloadBtnText}>
                          Download ({note.downloadsCount || 0})
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
                </View>
              );
            })}
            </View>
          )}
        </ScrollView>
      )}

      {/* ☁️ UPLOAD NOTE MODAL (Supabase Storage) */}
      <Modal visible={showUploadModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.modalHeaderIcon, { backgroundColor: colors.primaryTint }]}>
                  <Feather name="upload-cloud" size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Upload Academic Resource</Text>
                  <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>Uploads directly to Supabase</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowUploadModal(false)} disabled={uploading}>
                <Feather name="x" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 460 }}>
              {/* 📂 Phone File Dropzone / Selector */}
              <Text style={styles.inputLabel}>CHOOSE FILE FROM PHONE *</Text>
              <TouchableOpacity
                style={[styles.dropzone, { backgroundColor: colors.background, borderColor: colors.border }, selectedFile && styles.dropzoneActive]}
                onPress={handlePickDocument}
                activeOpacity={0.7}
                disabled={uploading}
              >
                {selectedFile ? (
                  <View style={styles.fileSelectedBox}>
                    <View style={[styles.fileSelectedIcon, { backgroundColor: colors.primaryTint }]}>
                      <Feather name="paperclip" size={24} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.fileNameText, { color: colors.textPrimary }]} numberOfLines={1}>
                        {selectedFile.name}
                      </Text>
                      <Text style={styles.fileSizeText}>
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.changeFileBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                      onPress={handlePickDocument}
                    >
                      <Text style={[styles.changeFileBtnText, { color: colors.textSecondary }]}>Change</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.dropzoneEmpty}>
                    <Feather name="upload-cloud" size={32} color={colors.textMuted} />
                    <Text style={[styles.dropzoneTitle, { color: colors.textPrimary }]}>Tap to choose document from phone</Text>
                    <Text style={[styles.dropzoneSub, { color: colors.textMuted }]}>Supports PDF, DOCX, PPTX, Images, ZIP</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Title Input */}
              <Text style={styles.inputLabel}>RESOURCE TITLE *</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Unit 2 Tree Traversal & Balancing Complete Guide"
                placeholderTextColor={colors.textMuted}
                value={newNote.title}
                onChangeText={(t) => setNewNote({ ...newNote, title: t })}
                editable={!uploading}
              />

              {/* Subject Selection Chips */}
              <Text style={styles.inputLabel}>SELECT SUBJECT *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {subjects.map((s) => (
                    <TouchableOpacity
                      key={s._id}
                      style={[styles.formChip, newNote.subjectId === s._id && styles.formChipActive]}
                      onPress={() => setNewNote({ ...newNote, subjectId: s._id })}
                    >
                      <Text style={[styles.formChipText, newNote.subjectId === s._id && styles.formChipTextActive]}>
                        {s.code} - {s.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              {/* Unit Selection */}
              <Text style={styles.inputLabel}>UNIT NUMBER *</Text>
              <View style={styles.formUnitRow}>
                {[1, 2, 3, 4, 5].map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={[styles.formUnitBtn, newNote.unit === u && styles.formUnitBtnActive]}
                    onPress={() => setNewNote({ ...newNote, unit: u })}
                  >
                    <Text style={[styles.formUnitBtnText, newNote.unit === u && styles.formUnitBtnTextActive]}>
                      Unit {u}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Resource Type Category */}
              <Text style={styles.inputLabel}>RESOURCE CATEGORY</Text>
              <View style={styles.formCatGrid}>
                {[
                  { id: 'notes', label: 'Unit Notes 📖' },
                  { id: 'pyq', label: 'PYQ / Question Bank 📝' },
                  { id: 'syllabus', label: 'Syllabus 📋' },
                  { id: 'lab', label: 'Lab Manual 🧪' },
                ].map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.formCatBtn, newNote.category === cat.id && styles.formCatBtnActive]}
                    onPress={() => setNewNote({ ...newNote, category: cat.id })}
                  >
                    <Text style={[styles.formCatBtnText, newNote.category === cat.id && styles.formCatBtnTextActive]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Description */}
              <Text style={styles.inputLabel}>DESCRIPTION / TOPICS COVERED</Text>
              <TextInput
                style={[styles.modalInput, { height: 60, textAlignVertical: 'top' }]}
                placeholder="Key topics, formulas, or instructions for classmates"
                placeholderTextColor={colors.textMuted}
                multiline
                value={newNote.description}
                onChangeText={(t) => setNewNote({ ...newNote, description: t })}
                editable={!uploading}
              />

              {/* Tags */}
              <Text style={styles.inputLabel}>TAGS (COMMA SEPARATED)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Trees, Algorithms, Midterm, Solved"
                placeholderTextColor={colors.textMuted}
                value={newNote.tags}
                onChangeText={(t) => setNewNote({ ...newNote, tags: t })}
                editable={!uploading}
              />
            </ScrollView>

            {/* Modal Action Buttons */}
            <View style={[styles.modalButtons, { borderTopColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }, uploading && { opacity: 0.7 }]}
                onPress={handleUploadNote}
                disabled={uploading}
              >
                {uploading ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <ActivityIndicator color="#FFF" size="small" />
                    <Text style={styles.saveBtnText}>Uploading...</Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Feather name="upload-cloud" size={18} color="#FFF" />
                    <Text style={styles.saveBtnText}>Upload & Publish</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                onPress={() => setShowUploadModal(false)}
                disabled={uploading}
              >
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
    backgroundColor: colors.background,
  },
  searchBarRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 10,
    alignItems: 'center',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardSecondary,
    borderRadius: 16,
    paddingHorizontal: 14,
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
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  uploadBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  filterScroll: {
    maxHeight: 40,
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  filterContainer: {
    gap: 8,
    alignItems: 'center',
  },
  filterPill: {
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: 'rgba(90, 75, 218, 0.12)',
    borderColor: colors.primary,
  },
  filterPillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterPillTextActive: {
    color: colors.primary,
    fontWeight: '800',
  },
  unitBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 6,
  },
  unitBarLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginRight: 2,
  },
  unitBtn: {
    flex: 1,
    backgroundColor: colors.cardSecondary,
    paddingVertical: 6,
    borderRadius: 999,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  unitBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  unitBtnText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  unitBtnTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  catScroll: {
    maxHeight: 38,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  catContainer: {
    gap: 6,
    alignItems: 'center',
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catChipActive: {
    backgroundColor: 'rgba(22, 163, 74, 0.12)',
    borderColor: colors.success,
  },
  catChipText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  catChipTextActive: {
    color: colors.success,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingTop: 4,
    paddingBottom: 40,
  },
  noteCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  unitTag: {
    backgroundColor: 'rgba(90, 75, 218, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  unitTagText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  subjectTag: {
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  subjectTagText: {
    color: colors.info,
    fontSize: 10,
    fontWeight: '700',
  },
  approvedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22, 163, 74, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  approvedTagText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '700',
  },
  pinnedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(217, 119, 6, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  pinnedTagText: {
    color: colors.warning,
    fontSize: 9,
    fontWeight: '800',
  },
  noteTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
    lineHeight: 20,
  },
  fileTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  fileTypeText: {
    color: colors.danger,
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
  tagBadge: {
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  metaText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  subMetaText: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  actionIconBtn: {
    backgroundColor: 'rgba(220, 38, 38, 0.08)',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.2)',
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    elevation: 2,
  },
  downloadBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.cardSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 16,
  },
  emptyUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyUploadBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  modalHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(90, 75, 218, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  dropzone: {
    backgroundColor: colors.cardSecondary,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  dropzoneActive: {
    borderColor: colors.success,
    borderStyle: 'solid',
    backgroundColor: 'rgba(22, 163, 74, 0.08)',
  },
  dropzoneEmpty: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  dropzoneTitle: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 6,
  },
  dropzoneSub: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  fileSelectedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  fileSelectedIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(90, 75, 218, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  fileSizeText: {
    fontSize: 11,
    color: colors.success,
    marginTop: 2,
  },
  changeFileBtn: {
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  changeFileBtnText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  modalInput: {
    backgroundColor: colors.cardSecondary,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 12,
  },
  formChip: {
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formChipActive: {
    backgroundColor: 'rgba(90, 75, 218, 0.12)',
    borderColor: colors.primary,
  },
  formChipText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  formChipTextActive: {
    color: colors.primary,
    fontWeight: '800',
  },
  formUnitRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  formUnitBtn: {
    flex: 1,
    backgroundColor: colors.cardSecondary,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  formUnitBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  formUnitBtnText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  formUnitBtnTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  formCatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  formCatBtn: {
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formCatBtnActive: {
    backgroundColor: 'rgba(22, 163, 74, 0.12)',
    borderColor: colors.success,
  },
  formCatBtnText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  formCatBtnTextActive: {
    color: colors.success,
    fontWeight: '800',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  saveBtn: {
    flex: 2,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: colors.cardSecondary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
});

export default NotesListScreen;
