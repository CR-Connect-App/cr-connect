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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';

export const ComplaintsScreen = () => {
  const { user, isCRorLR, isLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Complaint Modal
  const [showModal, setShowModal] = useState(false);
  const [newComplaint, setNewComplaint] = useState({
    title: '',
    description: '',
    category: 'infrastructure',
    isAnonymous: true,
    targetRep: 'cr',
  });

  // Resolve / Update Status Modal (CR/LR)
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({ status: 'in_progress', resolutionNotes: '' });

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.get('/complaints');
      if (res.data.success) setComplaints(res.data.complaints);
    } catch (err) {
      console.error('Error fetching complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateComplaint = async () => {
    if (!newComplaint.title || !newComplaint.description) {
      alert('Title and Description are required');
      return;
    }
    try {
      const res = await api.post('/complaints', newComplaint);
      if (res.data.success) {
        setShowModal(false);
        setNewComplaint({
          title: '',
          description: '',
          category: 'infrastructure',
          isAnonymous: true,
          targetRep: 'cr',
        });
        fetchComplaints();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to submit complaint');
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedComplaint) return;
    try {
      const res = await api.patch(`/complaints/${selectedComplaint._id}/status`, statusUpdate);
      if (res.data.success) {
        setSelectedComplaint(null);
        fetchComplaints();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to update complaint');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <View>
          <Text style={[styles.topTitle, { color: colors.textPrimary }]}>Confidential Suggestion Box</Text>
          <Text style={[styles.topSub, { color: colors.textSecondary }]}>Submit anonymous feedback or confidential issues</Text>
        </View>
        <TouchableOpacity style={styles.reportBtn} onPress={() => setShowModal(true)}>
          <Ionicons name="shield-outline" size={18} color="#FFF" />
          <Text style={styles.reportBtnText}>File Issue</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {complaints.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="shield-checkmark-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No unresolved complaints currently.</Text>
            </View>
          ) : (
            complaints.map((item) => {
              const isResolved = item.status === 'resolved';
              const isLRTarget = item.targetRep === 'lr';

              return (
                <GlassCard key={item._id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <View
                        style={[
                          styles.targetPill,
                          isLRTarget && { backgroundColor: 'rgba(236, 72, 153, 0.2)' },
                        ]}
                      >
                        <Text style={[styles.targetPillText, isLRTarget && { color: '#F472B6' }]}>
                          {isLRTarget ? '🌸 To Ladies Rep (LR)' : '👑 To Class Rep (CR)'}
                        </Text>
                      </View>
                      {item.isAnonymous && (
                        <View style={styles.anonPill}>
                          <Ionicons name="eye-off" size={10} color={colors.textMuted} />
                          <Text style={styles.anonText}>ANONYMOUS</Text>
                        </View>
                      )}
                    </View>

                    <View
                      style={[
                        styles.statusPill,
                        isResolved ? styles.statusResolved : styles.statusPending,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          isResolved ? { color: '#34D399' } : { color: '#FBBF24' },
                        ]}
                      >
                        {item.status.replace('_', ' ').toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.description}>{item.description}</Text>

                  {item.resolutionNotes ? (
                    <View style={styles.resolutionBox}>
                      <Text style={styles.resolutionLabel}>Resolution Notes by Rep:</Text>
                      <Text style={styles.resolutionContent}>{item.resolutionNotes}</Text>
                    </View>
                  ) : null}

                  <View style={styles.cardFooter}>
                    <Text style={styles.dateText}>
                      Submitted{' '}
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>

                    {isCRorLR && (
                      <TouchableOpacity
                        style={styles.updateBtn}
                        onPress={() => {
                          setSelectedComplaint(item);
                          setStatusUpdate({
                            status: item.status,
                            resolutionNotes: item.resolutionNotes || '',
                          });
                        }}
                      >
                        <Ionicons name="construct-outline" size={14} color="#FFF" style={{ marginRight: 4 }} />
                        <Text style={styles.updateBtnText}>Manage Resolution</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </GlassCard>
              );
            })
          )}
        </ScrollView>
      )}

      {/* SUBMIT COMPLAINT MODAL */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>File Confidential Issue</Text>

            {/* Target Rep */}
            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8 }}>
              <TouchableOpacity
                style={[styles.repBtn, newComplaint.targetRep === 'cr' && styles.repBtnActive]}
                onPress={() => setNewComplaint({ ...newComplaint, targetRep: 'cr' })}
              >
                <Text style={styles.repBtnText}>👑 Class Rep (CR)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.repBtn,
                  newComplaint.targetRep === 'lr' && [styles.repBtnActive, { backgroundColor: colors.lrPrimary }],
                ]}
                onPress={() => setNewComplaint({ ...newComplaint, targetRep: 'lr' })}
              >
                <Text style={styles.repBtnText}>🌸 Ladies Rep (LR)</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Issue Subject (e.g. Projector in Room 402 faulty)"
              placeholderTextColor={colors.textMuted}
              value={newComplaint.title}
              onChangeText={(t) => setNewComplaint({ ...newComplaint, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 90, textAlignVertical: 'top' }]}
              placeholder="Provide complete confidential details..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newComplaint.description}
              onChangeText={(t) => setNewComplaint({ ...newComplaint, description: t })}
            />

            <View style={styles.switchRow}>
              <View>
                <Text style={styles.switchLabel}>Submit Completely Anonymously</Text>
                <Text style={styles.switchSub}>Your name & roll number will be hidden</Text>
              </View>
              <Switch
                value={newComplaint.isAnonymous}
                onValueChange={(v) => setNewComplaint({ ...newComplaint, isAnonymous: v })}
                thumbColor={newComplaint.isAnonymous ? colors.success : '#64748B'}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateComplaint}>
                <Text style={styles.saveBtnText}>Submit Issue</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* MANAGE STATUS MODAL (REPRESENTATIVES) */}
      <Modal visible={!!selectedComplaint} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Update Complaint Status</Text>

            <View style={{ flexDirection: 'row', gap: 6, marginVertical: 10 }}>
              {['pending', 'in_progress', 'resolved'].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.statusSelectBtn, statusUpdate.status === s && styles.statusSelectActive]}
                  onPress={() => setStatusUpdate({ ...statusUpdate, status: s })}
                >
                  <Text style={[styles.statusSelectText, statusUpdate.status === s && { color: '#FFF' }]}>
                    {s.replace('_', ' ').toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Resolution summary or action taken..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={statusUpdate.resolutionNotes}
              onChangeText={(t) => setStatusUpdate({ ...statusUpdate, resolutionNotes: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateStatus}>
                <Text style={styles.saveBtnText}>Save Resolution</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedComplaint(null)}>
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
  topSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crPrimary,
    paddingHorizontal: 12,
    paddingVertical: 8,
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
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  targetPill: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  targetPillText: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '700',
  },
  anonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 3,
  },
  anonText: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '800',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  statusResolved: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  statusText: {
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
  },
  resolutionBox: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    borderLeftWidth: 3,
    borderColor: '#10B981',
  },
  resolutionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#34D399',
    marginBottom: 2,
  },
  resolutionContent: {
    fontSize: 12,
    color: colors.textPrimary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  updateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crSecondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  updateBtnText: {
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
    marginBottom: 8,
  },
  repBtn: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  repBtnActive: {
    backgroundColor: colors.crPrimary,
    borderColor: colors.crSecondary,
  },
  repBtnText: {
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  switchSub: {
    fontSize: 11,
    color: colors.textMuted,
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
  statusSelectBtn: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusSelectActive: {
    backgroundColor: colors.crSecondary,
  },
  statusSelectText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  center: {
    padding: 40,
    alignItems: 'center',
  },
});

export default ComplaintsScreen;
