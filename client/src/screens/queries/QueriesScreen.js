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

export const QueriesScreen = () => {
  const { user, isCR, isLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('private'); // 'private' or 'discussions'
  const [privateQueries, setPrivateQueries] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Chat / Query Detail Modal
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [chatMessage, setChatMessage] = useState('');

  // Active Discussion Detail Modal
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [answerContent, setAnswerContent] = useState('');

  // New Private Query Modal
  const [showNewQueryModal, setShowNewQueryModal] = useState(false);
  const [newQueryData, setNewQueryData] = useState({ subject: '', message: '', targetRole: 'cr' });

  // New Discussion Modal
  const [showNewDiscModal, setShowNewDiscModal] = useState(false);
  const [newDiscData, setNewDiscData] = useState({ title: '', content: '', tags: '' });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'private') {
        const res = await api.get('/queries/private');
        if (res.data.success) setPrivateQueries(res.data.queries);
      } else {
        const res = await api.get('/queries/discussions');
        if (res.data.success) setDiscussions(res.data.discussions);
      }
    } catch (err) {
      console.error('Error fetching queries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuery = async () => {
    if (!newQueryData.subject || !newQueryData.message) {
      alert('Subject and Message are required');
      return;
    }
    try {
      const res = await api.post('/queries/private', newQueryData);
      if (res.data.success) {
        setShowNewQueryModal(false);
        setNewQueryData({ subject: '', message: '', targetRole: 'cr' });
        fetchData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to create query');
    }
  };

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || !selectedQuery) return;
    try {
      const res = await api.post(`/queries/private/${selectedQuery._id}/messages`, {
        message: chatMessage.trim(),
      });
      if (res.data.success) {
        setSelectedQuery(res.data.query);
        setChatMessage('');
        fetchData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to send message');
    }
  };

  const handleCreateDiscussion = async () => {
    if (!newDiscData.title || !newDiscData.content) {
      alert('Title and Content are required');
      return;
    }
    try {
      const res = await api.post('/queries/discussions', {
        ...newDiscData,
        tags: newDiscData.tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      if (res.data.success) {
        setShowNewDiscModal(false);
        setNewDiscData({ title: '', content: '', tags: '' });
        fetchData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to post discussion');
    }
  };

  const handleAddAnswer = async () => {
    if (!answerContent.trim() || !selectedDiscussion) return;
    try {
      const res = await api.post(`/queries/discussions/${selectedDiscussion._id}/answers`, {
        content: answerContent.trim(),
      });
      if (res.data.success) {
        setSelectedDiscussion(res.data.discussion);
        setAnswerContent('');
        fetchData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to submit answer');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'private' && styles.tabActive]}
          onPress={() => setActiveTab('private')}
        >
          <Ionicons
            name="lock-closed-outline"
            size={16}
            color={activeTab === 'private' ? '#FFF' : colors.textSecondary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabText, activeTab === 'private' && styles.tabTextActive]}>
            1-on-1 Helpdesk (CR / LR)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'discussions' && styles.tabActive]}
          onPress={() => setActiveTab('discussions')}
        >
          <Ionicons
            name="people-outline"
            size={16}
            color={activeTab === 'discussions' ? '#FFF' : colors.textSecondary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabText, activeTab === 'discussions' && styles.tabTextActive]}>
            Public Forum Q&A
          </Text>
        </TouchableOpacity>
      </View>

      {/* Action Bar */}
      <View style={styles.actionBar}>
        {activeTab === 'private' ? (
          <TouchableOpacity style={styles.actionBtn} onPress={() => setShowNewQueryModal(true)}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color="#FFF" />
            <Text style={styles.actionBtnText}>Ask CR or LR Privately</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.actionBtn} onPress={() => setShowNewDiscModal(true)}>
            <Ionicons name="help-circle-outline" size={18} color="#FFF" />
            <Text style={styles.actionBtnText}>Ask Public Question</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : activeTab === 'private' ? (
        <ScrollView contentContainerStyle={styles.listContent}>
          {privateQueries.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="chatbubbles-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No private queries yet. Need help? Start a conversation.</Text>
            </View>
          ) : (
            privateQueries.map((q) => {
              const lastMsg = q.messages[q.messages.length - 1];
              const isTargetLR = q.targetRole === 'lr';
              return (
                <TouchableOpacity key={q._id} activeOpacity={0.8} onPress={() => setSelectedQuery(q)}>
                  <GlassCard style={styles.queryCard}>
                    <View style={styles.cardHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <View style={[styles.targetBadge, isTargetLR && { backgroundColor: 'rgba(236, 72, 153, 0.2)' }]}>
                          <Text style={[styles.targetBadgeText, isTargetLR && { color: '#F472B6' }]}>
                            {isTargetLR ? '🌸 LR Channel' : '👑 CR Channel'}
                          </Text>
                        </View>
                        <View style={[styles.statusBadge, q.status === 'resolved' && styles.statusResolved]}>
                          <Text style={styles.statusText}>{q.status.replace('_', ' ').toUpperCase()}</Text>
                        </View>
                      </View>
                      <Text style={styles.timeText}>
                        {new Date(q.updatedAt || q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>

                    <Text style={styles.querySubject}>{q.subject}</Text>
                    {lastMsg && (
                      <Text style={styles.lastMsgText} numberOfLines={1}>
                        <Text style={{ fontWeight: '700', color: colors.textPrimary }}>
                          {lastMsg.senderRole.toUpperCase()}:
                        </Text>{' '}
                        {lastMsg.message}
                      </Text>
                    )}
                  </GlassCard>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {discussions.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="people-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No discussions posted yet.</Text>
            </View>
          ) : (
            discussions.map((d) => (
              <TouchableOpacity key={d._id} activeOpacity={0.8} onPress={() => setSelectedDiscussion(d)}>
                <GlassCard style={styles.queryCard}>
                  <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {d.isPinned && (
                        <View style={styles.pinnedPill}>
                          <Ionicons name="pin" size={10} color="#F59E0B" />
                          <Text style={styles.pinnedText}>PINNED</Text>
                        </View>
                      )}
                      <Text style={styles.authorMeta}>Asked by {d.authorId?.name || 'Student'}</Text>
                    </View>
                    <View style={styles.answersCountPill}>
                      <Ionicons name="chatbox" size={12} color="#34D399" />
                      <Text style={styles.answersCountText}>{d.answers?.length || 0} Answers</Text>
                    </View>
                  </View>

                  <Text style={styles.querySubject}>{d.title}</Text>
                  <Text style={styles.lastMsgText} numberOfLines={2}>
                    {d.content}
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}

      {/* CHAT MODAL: 1-ON-1 QUERY CONVERSATION */}
      <Modal visible={!!selectedQuery} animationType="slide">
        <View style={styles.chatContainer}>
          <View style={styles.chatHeader}>
            <TouchableOpacity onPress={() => setSelectedQuery(null)} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.chatTitle} numberOfLines={1}>
                {selectedQuery?.subject}
              </Text>
              <Text style={styles.chatSub}>
                {selectedQuery?.targetRole === 'lr' ? '🌸 Ladies Rep Channel' : '👑 Class Rep Channel'} • Status: {selectedQuery?.status}
              </Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.messagesScroll}>
            {selectedQuery?.messages.map((m, idx) => {
              const isMine = m.senderId === user?._id || m.senderId?._id === user?._id;
              return (
                <View
                  key={idx}
                  style={[
                    styles.messageBubble,
                    isMine ? styles.myMessage : styles.theirMessage,
                  ]}
                >
                  <Text style={styles.senderRoleLabel}>{m.senderRole.toUpperCase()}</Text>
                  <Text style={styles.messageText}>{m.message}</Text>
                  <Text style={styles.msgTime}>
                    {new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatTextInput}
              placeholder="Type your message..."
              placeholderTextColor={colors.textMuted}
              value={chatMessage}
              onChangeText={setChatMessage}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
              <Ionicons name="send" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* DISCUSSION DETAIL MODAL */}
      <Modal visible={!!selectedDiscussion} animationType="slide">
        <View style={styles.chatContainer}>
          <View style={styles.chatHeader}>
            <TouchableOpacity onPress={() => setSelectedDiscussion(null)} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.chatTitle} numberOfLines={1}>
                {selectedDiscussion?.title}
              </Text>
              <Text style={styles.chatSub}>
                By {selectedDiscussion?.authorId?.name} • {selectedDiscussion?.answers?.length || 0} Answers
              </Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.messagesScroll}>
            {/* Question Body */}
            <GlassCard style={{ padding: 14, marginBottom: 14 }}>
              <Text style={styles.discFullContent}>{selectedDiscussion?.content}</Text>
            </GlassCard>

            <Text style={styles.answersHeader}>ANSWERS & REPLIES</Text>

            {selectedDiscussion?.answers?.map((ans, idx) => (
              <GlassCard key={idx} style={styles.answerCard}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={styles.ansAuthor}>{ans.authorId?.name || 'Class Representative'}</Text>
                  {ans.isAccepted && (
                    <View style={styles.acceptedBadge}>
                      <Ionicons name="checkmark" size={12} color="#10B981" />
                      <Text style={styles.acceptedText}>Accepted Solution</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.ansContent}>{ans.content}</Text>
              </GlassCard>
            ))}
          </ScrollView>

          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatTextInput}
              placeholder="Write a helpful answer..."
              placeholderTextColor={colors.textMuted}
              value={answerContent}
              onChangeText={setAnswerContent}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleAddAnswer}>
              <Ionicons name="arrow-up" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* NEW PRIVATE QUERY MODAL */}
      <Modal visible={showNewQueryModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Ask Representative Privately</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8 }}>
              <TouchableOpacity
                style={[styles.repSelectBtn, newQueryData.targetRole === 'cr' && styles.repSelectActive]}
                onPress={() => setNewQueryData({ ...newQueryData, targetRole: 'cr' })}
              >
                <Text style={styles.repSelectText}>👑 Class Rep (CR)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.repSelectBtn,
                  newQueryData.targetRole === 'lr' && [styles.repSelectActive, { backgroundColor: colors.lrPrimary }],
                ]}
                onPress={() => setNewQueryData({ ...newQueryData, targetRole: 'lr' })}
              >
                <Text style={styles.repSelectText}>🌸 Ladies Rep (LR)</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Subject (e.g. Leave submission, Doubt)"
              placeholderTextColor={colors.textMuted}
              value={newQueryData.subject}
              onChangeText={(t) => setNewQueryData({ ...newQueryData, subject: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 100, textAlignVertical: 'top' }]}
              placeholder="Describe your question or situation..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newQueryData.message}
              onChangeText={(t) => setNewQueryData({ ...newQueryData, message: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateQuery}>
                <Text style={styles.saveBtnText}>Send to Rep</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowNewQueryModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* NEW DISCUSSION MODAL */}
      <Modal visible={showNewDiscModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Post Public Discussion</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Question Title (e.g. How to solve question 3 in DBMS tutorial?)"
              placeholderTextColor={colors.textMuted}
              value={newDiscData.title}
              onChangeText={(t) => setNewDiscData({ ...newDiscData, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 100, textAlignVertical: 'top' }]}
              placeholder="Details and context..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newDiscData.content}
              onChangeText={(t) => setNewDiscData({ ...newDiscData, content: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Tags separated by commas (e.g. DBMS, Tutorial, Sem4)"
              placeholderTextColor={colors.textMuted}
              value={newDiscData.tags}
              onChangeText={(t) => setNewDiscData({ ...newDiscData, tags: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateDiscussion}>
                <Text style={styles.saveBtnText}>Post Question</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowNewDiscModal(false)}>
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.cardSolid,
    borderRadius: 10,
    margin: 16,
    marginBottom: 8,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: colors.crPrimary,
  },
  tabText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  actionBar: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.crSecondary,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actionBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  queryCard: {
    padding: 14,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  targetBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  targetBadgeText: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusResolved: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  statusText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  timeText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  querySubject: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  lastMsgText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  authorMeta: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  pinnedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 3,
  },
  pinnedText: {
    color: '#FBBF24',
    fontSize: 9,
    fontWeight: '800',
  },
  answersCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  answersCountText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '700',
  },
  center: {
    padding: 40,
    alignItems: 'center',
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
  chatContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.cardSolid,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  backBtn: {
    padding: 4,
  },
  chatTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  chatSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  messagesScroll: {
    padding: 16,
    paddingBottom: 20,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: colors.crPrimary,
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
  },
  senderRoleLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 2,
  },
  messageText: {
    color: '#FFF',
    fontSize: 13,
    lineHeight: 18,
  },
  msgTime: {
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.6)',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  chatInputRow: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: colors.cardSolid,
    borderTopWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 13,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: colors.crPrimary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  discFullContent: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  answersHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 10,
  },
  answerCard: {
    padding: 12,
    marginBottom: 10,
  },
  ansAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.crSecondary,
  },
  acceptedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 3,
  },
  acceptedText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '700',
  },
  ansContent: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    marginTop: 4,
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
  repSelectBtn: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  repSelectActive: {
    backgroundColor: colors.crPrimary,
    borderColor: colors.crSecondary,
  },
  repSelectText: {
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
});

export default QueriesScreen;
