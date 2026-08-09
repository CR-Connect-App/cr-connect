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
import { triggerHaptic } from '../../services/haptics';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';

export const PollsScreen = () => {
  const { user, isCRorLR, isLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Poll Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPoll, setNewPoll] = useState({
    title: '',
    description: '',
    options: ['', ''],
    isGirlsOnly: false,
  });

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    setLoading(true);
    try {
      const res = await api.get('/polls');
      if (res.data.success) setPolls(res.data.polls);
    } catch (err) {
      console.error('Error fetching polls:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (pollId, optionIndex) => {
    triggerHaptic('medium');
    try {
      const res = await api.post(`/polls/${pollId}/vote`, {
        optionIndexes: [optionIndex],
      });
      if (res.data.success) {
        fetchPolls();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to submit vote');
    }
  };

  const handleAddOptionField = () => {
    setNewPoll({ ...newPoll, options: [...newPoll.options, ''] });
  };

  const handleOptionChange = (text, index) => {
    const updated = [...newPoll.options];
    updated[index] = text;
    setNewPoll({ ...newPoll, options: updated });
  };

  const handleCreatePoll = async () => {
    triggerHaptic('light');
    const validOptions = newPoll.options.filter((o) => o.trim().length > 0);
    if (!newPoll.title || validOptions.length < 2) {
      alert('Poll question and at least 2 options are required');
      return;
    }

    try {
      const res = await api.post('/polls', {
        ...newPoll,
        options: validOptions,
        expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
      });
      if (res.data.success) {
        setShowCreateModal(false);
        setNewPoll({ title: '', description: '', options: ['', ''], isGirlsOnly: false });
        fetchPolls();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to create poll');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Text style={[styles.topTitle, { color: colors.textPrimary }]}>Division Decision Polls</Text>
        {isCRorLR && (
          <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreateModal(true)}>
            <Ionicons name="bar-chart" size={18} color="#FFF" />
            <Text style={styles.createBtnText}>Create Poll</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {polls.map((item) => {
            const hasVoted = item.userVoted;
            const totalVotes = item.totalVotes || 0;

            return (
              <GlassCard
                key={item._id}
                style={[styles.card, item.isGirlsOnly && styles.girlsOnlyCard]}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {item.isGirlsOnly && (
                      <View style={styles.girlsPill}>
                        <Ionicons name="flower" size={11} color="#EC4899" />
                        <Text style={styles.girlsPillText}>GIRLS-ONLY (LR)</Text>
                      </View>
                    )}
                    <View style={styles.activePill}>
                      <Text style={styles.activePillText}>
                        {item.isActive ? 'ACTIVE' : 'CLOSED'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.votesCount}>{totalVotes} Total Votes</Text>
                </View>

                <Text style={styles.pollTitle}>{item.title}</Text>
                {item.description ? <Text style={styles.pollDesc}>{item.description}</Text> : null}

                {/* Poll Options */}
                <View style={styles.optionsContainer}>
                  {item.options.map((opt, idx) => {
                    const pct = totalVotes > 0 ? Math.round((opt.voteCount / totalVotes) * 100) : 0;
                    const isSelected = item.userSelectedOptions?.includes(idx);

                    return (
                      <TouchableOpacity
                        key={idx}
                        style={[
                          styles.optionBtn,
                          isSelected && styles.optionSelected,
                          hasVoted && styles.optionVotedMode,
                        ]}
                        disabled={hasVoted || !item.isActive}
                        onPress={() => handleVote(item._id, idx)}
                      >
                        {/* Progress fill bar */}
                        {hasVoted && (
                          <View
                            style={[
                              styles.progressFill,
                              { width: `${pct}%` },
                              isSelected && { backgroundColor: 'rgba(99, 102, 241, 0.35)' },
                            ]}
                          />
                        )}

                        <View style={styles.optionContent}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                            {isSelected && (
                              <Ionicons
                                name="checkmark-circle"
                                size={16}
                                color={colors.crSecondary}
                                style={{ marginRight: 6 }}
                              />
                            )}
                            <Text
                              style={[
                                styles.optionText,
                                isSelected && { color: '#FFF', fontWeight: '700' },
                              ]}
                            >
                              {opt.text}
                            </Text>
                          </View>
                          {hasVoted && <Text style={styles.pctText}>{pct}%</Text>}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.footerAuthor}>
                    Created by {item.createdBy?.name || 'Class Representative'}
                  </Text>
                  {hasVoted && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Ionicons name="checkmark-done" size={14} color="#10B981" />
                      <Text style={styles.votedStatus}>Voted</Text>
                    </View>
                  )}
                </View>
              </GlassCard>
            );
          })}
        </ScrollView>
      )}

      {/* CREATE POLL MODAL */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create New Class Poll</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Poll Question / Topic"
              placeholderTextColor={colors.textMuted}
              value={newPoll.title}
              onChangeText={(t) => setNewPoll({ ...newPoll, title: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Optional Description"
              placeholderTextColor={colors.textMuted}
              value={newPoll.description}
              onChangeText={(t) => setNewPoll({ ...newPoll, description: t })}
            />

            <Text style={styles.optionsHeader}>CHOICE OPTIONS</Text>
            {newPoll.options.map((opt, i) => (
              <TextInput
                key={i}
                style={styles.modalInput}
                placeholder={`Option ${i + 1}`}
                placeholderTextColor={colors.textMuted}
                value={opt}
                onChangeText={(t) => handleOptionChange(t, i)}
              />
            ))}

            <TouchableOpacity style={styles.addOptionBtn} onPress={handleAddOptionField}>
              <Ionicons name="add" size={16} color={colors.crSecondary} />
              <Text style={styles.addOptionText}>Add Another Option</Text>
            </TouchableOpacity>

            {isLR && (
              <View style={styles.switchRow}>
                <Text style={[styles.switchLabel, { color: '#F472B6' }]}>
                  🌸 Girls-Only Poll (Ladies Rep Initiative)
                </Text>
                <Switch
                  value={newPoll.isGirlsOnly}
                  onValueChange={(val) => setNewPoll({ ...newPoll, isGirlsOnly: val })}
                  thumbColor={newPoll.isGirlsOnly ? colors.lrPrimary : '#64748B'}
                />
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreatePoll}>
                <Text style={styles.saveBtnText}>Launch Poll</Text>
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
    marginBottom: 14,
  },
  girlsOnlyCard: {
    borderColor: 'rgba(236, 72, 153, 0.4)',
    backgroundColor: 'rgba(236, 72, 153, 0.06)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  girlsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(236, 72, 153, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 3,
  },
  girlsPillText: {
    color: '#F472B6',
    fontSize: 10,
    fontWeight: '800',
  },
  activePill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activePillText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '800',
  },
  votesCount: {
    fontSize: 11,
    color: colors.textMuted,
  },
  pollTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  pollDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  optionsContainer: {
    gap: 8,
    marginVertical: 8,
  },
  optionBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  optionSelected: {
    borderColor: colors.crSecondary,
  },
  optionVotedMode: {
    backgroundColor: '#1E293B',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    zIndex: 1,
  },
  optionText: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  pctText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
    marginLeft: 10,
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
  footerAuthor: {
    fontSize: 11,
    color: colors.textMuted,
  },
  votedStatus: {
    fontSize: 11,
    fontWeight: '700',
    color: '#34D399',
  },
  optionsHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 6,
  },
  addOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginBottom: 10,
  },
  addOptionText: {
    color: colors.crSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  switchLabel: {
    fontSize: 12,
    fontWeight: '600',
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

export default PollsScreen;
