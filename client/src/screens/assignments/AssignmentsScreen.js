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

export const AssignmentsScreen = () => {
  const { user, isCRorLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Submit Modal
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Create Assignment Modal (CR/LR)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    subjectId: '',
    dueDate: '',
  });
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [assignRes, subjRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/notes/subjects'),
      ]);
      if (assignRes.data.success) setAssignments(assignRes.data.assignments);
      if (subjRes.data.success) {
        setSubjects(subjRes.data.subjects);
        if (subjRes.data.subjects.length > 0) {
          setNewAssignment((a) => ({ ...a, subjectId: subjRes.data.subjects[0]._id }));
        }
      }
    } catch (err) {
      console.error('Error fetching assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = async () => {
    if (!newAssignment.title || !newAssignment.subjectId || !newAssignment.dueDate) {
      alert('Title, Subject, and Due Date (YYYY-MM-DD) are required');
      return;
    }
    try {
      const res = await api.post('/assignments', newAssignment);
      if (res.data.success) {
        setShowCreateModal(false);
        fetchData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to create assignment');
    }
  };

  const handleSubmitWork = async () => {
    if (!selectedAssignment) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/assignments/${selectedAssignment._id}/submit`, {});
      if (res.data.success) {
        alert('Assignment submitted successfully!');
        setSelectedAssignment(null);
        fetchData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Text style={[styles.topTitle, { color: colors.textPrimary }]}>Academic Assignments</Text>
        {isCRorLR && (
          <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreateModal(true)}>
            <Ionicons name="add-circle-outline" size={18} color="#FFF" />
            <Text style={styles.createBtnText}>Add Assignment</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {assignments.map((item) => {
            const isDueSoon = new Date(item.dueDate) - new Date() < 3 * 24 * 3600 * 1000;
            const isSubmitted = item.status === 'submitted' || item.status === 'late';

            return (
              <GlassCard key={item._id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.subjTag}>
                    <Text style={styles.subjTagText}>{item.subjectId?.name || 'Subject'}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      isSubmitted && styles.statusSubmitted,
                      item.status === 'overdue' && styles.statusOverdue,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        isSubmitted && { color: '#34D399' },
                        item.status === 'overdue' && { color: '#F87171' },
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
                    <Ionicons name="time-outline" size={14} color={isDueSoon ? '#F59E0B' : colors.textSecondary} />
                    <Text style={[styles.metaText, isDueSoon && { color: '#FBBF24', fontWeight: '700' }]}>
                      Due: {new Date(item.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.metaText}>{item.submissions?.length || 0} Submissions</Text>
                  </View>
                </View>

                <View style={styles.actionsRow}>
                  {item.attachments?.length > 0 && (
                    <TouchableOpacity
                      style={styles.specBtn}
                      onPress={() => alert(`Opening assignment specification PDF: ${item.attachments[0].fileName}`)}
                    >
                      <Ionicons name="document-attach" size={15} color={colors.crSecondary} />
                      <Text style={styles.specBtnText}>View Spec PDF</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={[styles.submitBtn, isSubmitted && styles.submitBtnDone]}
                    onPress={() => setSelectedAssignment(item)}
                  >
                    <Ionicons
                      name={isSubmitted ? 'checkmark-circle' : 'cloud-upload'}
                      size={15}
                      color="#FFF"
                      style={{ marginRight: 4 }}
                    />
                    <Text style={styles.submitBtnText}>
                      {isSubmitted ? 'Re-upload Submission' : 'Submit Assignment'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </GlassCard>
            );
          })}
        </ScrollView>
      )}

      {/* SUBMISSION MODAL */}
      <Modal visible={!!selectedAssignment} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Submit Assignment</Text>
            <Text style={styles.modalSub}>{selectedAssignment?.title}</Text>

            <View style={styles.fileDropBox}>
              <Ionicons name="cloud-upload" size={40} color={colors.crSecondary} />
              <Text style={styles.dropText}>Ready to attach your project files</Text>
              <Text style={styles.dropSub}>PDF, ZIP or DOCX up to 25MB</Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSubmitWork} disabled={submitting}>
                {submitting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveBtnText}>Confirm & Turn In</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedAssignment(null)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* CREATE ASSIGNMENT MODAL (CR/LR) */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create Class Assignment</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Assignment Title (e.g. Assignment 3: B-Trees)"
              placeholderTextColor={colors.textMuted}
              value={newAssignment.title}
              onChangeText={(t) => setNewAssignment({ ...newAssignment, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Instructions & Submission Guidelines..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newAssignment.description}
              onChangeText={(t) => setNewAssignment({ ...newAssignment, description: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Due Date (YYYY-MM-DD e.g. 2026-03-25)"
              placeholderTextColor={colors.textMuted}
              value={newAssignment.dueDate}
              onChangeText={(t) => setNewAssignment({ ...newAssignment, dueDate: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateAssignment}>
                <Text style={styles.saveBtnText}>Publish Assignment</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowCreateModal(false)}>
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
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crPrimary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  createBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  subjTag: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  subjTagText: {
    color: '#818CF8',
    fontSize: 11,
    fontWeight: '700',
  },
  statusPill: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusSubmitted: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  statusOverdue: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  statusPillText: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 4,
  },
  description: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  specBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  specBtnText: {
    color: colors.crSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crPrimary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  submitBtnDone: {
    backgroundColor: colors.success,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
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
  },
  modalSub: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  fileDropBox: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    borderStyle: 'dashed',
    alignItems: 'center',
    padding: 24,
    marginVertical: 10,
  },
  dropText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 8,
  },
  dropSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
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

export default AssignmentsScreen;
