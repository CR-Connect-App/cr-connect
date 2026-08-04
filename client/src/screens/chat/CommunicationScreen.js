import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api, { SERVER_URL } from '../../services/api';
import { typography, spacing } from '../../theme/colors';
import { triggerHaptic } from '../../services/haptics';
import io from 'socket.io-client';

// ─── CHANNEL TABS ──────────────────────────────────────────────────────
const CHANNELS = [
  { id: 'public', label: 'Public Chat', icon: 'chatbubbles', emoji: '💬' },
  { id: 'cr_private', label: 'Chat with CR', icon: 'person', emoji: '👨‍💼' },
  { id: 'lr_private', label: 'Chat with LR', icon: 'person', emoji: '👩‍💼' },
];

const EMOJI_REACTIONS = ['❤️', '👍', '😂', '😮', '🔥', '👏'];

const CommunicationScreen = () => {
  const { user, role, isCR, isLR, isCRorLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [activeChannel, setActiveChannel] = useState('public');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [inputText, setInputText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [showPinned, setShowPinned] = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Private channel thread state (for CR/LR)
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [loadingThreads, setLoadingThreads] = useState(false);

  // Note picker state
  const [showNotePicker, setShowNotePicker] = useState(false);
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);

  // Action menu
  const [actionMessage, setActionMessage] = useState(null);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const flatListRef = useRef(null);
  const socketRef = useRef(null);
  const typingTimeout = useRef(null);

  const rawDivisionId = user?.divisionId?._id || user?.divisionId || user?.division?._id || user?.division;
  const divisionId = rawDivisionId ? String(rawDivisionId) : '';
  const userId = String(user?._id || user?.id || '');

  // Persistent refs for socket listeners to avoid reconnect churn and stale closures
  const activeChannelRef = useRef(activeChannel);
  activeChannelRef.current = activeChannel;

  const selectedThreadRef = useRef(selectedThread);
  selectedThreadRef.current = selectedThread;

  const isCRorLRRef = useRef(isCRorLR);
  isCRorLRRef.current = isCRorLR;

  const userRef = useRef(user);
  userRef.current = user;

  // ─── SOCKET.IO CONNECTION ─────────────────────────────────────────
  useEffect(() => {
    if (!divisionId) return;

    const socket = io(SERVER_URL, {
      // Polling first — always works over HTTP even on Render free-tier cold starts
      // WebSocket upgrade happens automatically once polling connection is stable
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });
    socketRef.current = socket;

    const joinRooms = () => {
      socket.emit('join_division_chat', divisionId);
      socket.emit('join_division', divisionId);
      if (userId) {
        socket.emit('join_user', userId);
      }
    };

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      joinRooms();
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log('Socket reconnected after', attemptNumber, 'attempts');
      joinRooms();
    });

    socket.on('connect_error', (err) => {
      console.warn('Socket connection error:', err.message);
    });

    socket.on('new_chat_message', (msg) => {
      if (!msg || !msg._id) return;
      const currentChannel = activeChannelRef.current;
      const currentThread = selectedThreadRef.current;
      const currentIsCRorLR = isCRorLRRef.current;
      const currentUser = userRef.current;
      const myId = String(currentUser?._id || currentUser?.id || '');

      // If message is for another channel
      if (msg.channelType && msg.channelType !== currentChannel) {
        if (currentIsCRorLR && (msg.channelType === 'cr_private' || msg.channelType === 'lr_private')) {
          fetchThreads();
        }
        return;
      }

      // If message is in private channel
      if (currentChannel === 'cr_private' || currentChannel === 'lr_private') {
        const sId = String(msg.senderId?._id || msg.senderId || '');
        const rId = String(msg.receiverId?._id || msg.receiverId || '');

        if (currentIsCRorLR) {
          fetchThreads(); // update threads list
          if (!currentThread) return; // in thread list screen, don't append to single conversation
          const threadStudentId = String(currentThread.studentId?._id || currentThread.studentId || '');
          if (sId !== threadStudentId && rId !== threadStudentId) return;
        } else {
          // If regular student, ensure message belongs to me
          if (sId !== myId && rId !== myId) return;
        }
      }

      setMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    });

    socket.on('chat_reaction_updated', ({ messageId, reactions }) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, reactions } : m))
      );
    });

    socket.on('chat_message_deleted', ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, isDeleted: true, message: 'This message was deleted' } : m
        )
      );
    });

    socket.on('chat_message_edited', ({ messageId, message, isEdited }) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, message, isEdited } : m))
      );
    });

    socket.on('chat_pin_toggled', ({ messageId, isPinned }) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, isPinned } : m))
      );
    });

    socket.on('user_typing', ({ userId: typingUserId, userName }) => {
      setTypingUsers((prev) => {
        if (prev.find((u) => u.userId === typingUserId)) return prev;
        return [...prev, { userId: typingUserId, userName }];
      });
    });

    socket.on('user_stopped_typing', ({ userId: stoppedUserId }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== stoppedUserId));
    });

    return () => {
      socket.emit('leave_division_chat', divisionId);
      socket.disconnect();
    };
  }, [divisionId, userId]);

  // ─── FETCH MESSAGES ───────────────────────────────────────────────
  const fetchMessages = useCallback(
    async (pageNum = 1, append = false, isSilent = false) => {
      try {
        if (!isSilent) {
          if (pageNum === 1) setLoading(true);
          else setLoadingMore(true);
        }

        const params = {
          channelType: activeChannel,
          page: pageNum,
          limit: 50,
        };

        if (searchQuery) params.search = searchQuery;

        // For private channels, if CR/LR and viewing a specific student thread
        if ((activeChannel === 'cr_private' || activeChannel === 'lr_private') && isCRorLR && selectedThread) {
          params.receiverId = selectedThread.studentId;
        }

        const { data } = await api.get('/chat', { params });
        if (data && data.success && data.messages) {
          if (append) {
            setMessages((prev) => [...data.messages, ...prev]);
          } else if (isSilent) {
            setMessages((prev) => {
              if (!prev || prev.length === 0) return data.messages;
              const prevLastId = prev[prev.length - 1]?._id;
              const newLastId = data.messages[data.messages.length - 1]?._id;
              if (prevLastId !== newLastId || prev.length !== data.messages.length) {
                setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
                return data.messages;
              }
              return prev;
            });
          } else {
            setMessages(data.messages);
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 100);
          }
          setHasMore(data.pagination?.hasMore || false);
          setPage(pageNum);
        }
      } catch (err) {
        if (!isSilent) console.error('Error fetching chat messages:', err.message);
      } finally {
        if (!isSilent) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [activeChannel, searchQuery, selectedThread, isCRorLR]
  );

  // Initial load
  useEffect(() => {
    setMessages([]);
    setPage(1);
    setSelectedThread(null);
    if ((activeChannel === 'cr_private' || activeChannel === 'lr_private') && isCRorLR) {
      fetchThreads();
    } else {
      fetchMessages(1);
    }
  }, [activeChannel]);

  // When a thread is selected by CR/LR
  useEffect(() => {
    if (selectedThread) {
      setMessages([]);
      fetchMessages(1);
    }
  }, [selectedThread]);

  // Real-time continuous background sync (every 3 seconds fallback)
  useEffect(() => {
    if (!divisionId) return;
    if ((activeChannel === 'cr_private' || activeChannel === 'lr_private') && isCRorLR && !selectedThread) {
      return;
    }

    const interval = setInterval(() => {
      fetchMessages(1, false, true);
    }, 3000);

    return () => clearInterval(interval);
  }, [divisionId, activeChannel, selectedThread, isCRorLR, fetchMessages]);

  // ─── FETCH THREADS (for CR/LR private inbox) ──────────────────────
  const fetchThreads = async () => {
    setLoadingThreads(true);
    try {
      const { data } = await api.get('/chat/threads', {
        params: { channelType: activeChannel },
      });
      if (data && data.success) {
        setThreads(data.threads || []);
      }
    } catch (err) {
      console.error('Error fetching threads:', err.message);
    } finally {
      setLoadingThreads(false);
      setLoading(false);
    }
  };

  // ─── FETCH PINNED MESSAGES ───────────────────────────────────────
  const fetchPinnedMessages = async () => {
    try {
      const { data } = await api.get('/chat/pinned', {
        params: { channelType: activeChannel },
      });
      if (data && data.success) {
        setPinnedMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Error fetching pinned messages:', err.message);
    }
  };

  // ─── FETCH NOTES FOR SHARING ──────────────────────────────────────
  const fetchNotes = async () => {
    setLoadingNotes(true);
    try {
      const { data } = await api.get('/notes');
      if (data && data.success) {
        setNotes(data.notes || []);
      }
    } catch (err) {
      console.error('Error fetching notes:', err.message);
    } finally {
      setLoadingNotes(false);
    }
  };

  // ─── SEND MESSAGE ────────────────────────────────────────────────
  const handleSendMessage = async (noteId = null) => {
    const trimmed = inputText.trim();
    if (!trimmed && !noteId) return;

    const payload = {
      channelType: activeChannel,
      message: trimmed,
      messageType: noteId ? 'note_link' : 'text',
    };

    if (noteId) payload.noteId = noteId;
    if (replyTo) payload.replyToMessageId = replyTo._id;

    // For private channels
    if (activeChannel === 'cr_private' || activeChannel === 'lr_private') {
      if (isCRorLR && selectedThread) {
        payload.receiverId = selectedThread.studentId;
      }
    }

    setSending(true);
    try {
      const { data } = await api.post('/chat', payload);
      // Backend may return the message under 'chatMessage' (new) or 'message' (old deployed)
      const newMsg = data?.chatMessage || (data?.success && data?.message && typeof data.message === 'object' && data.message._id ? data.message : null);
      if (newMsg && newMsg._id) {
        triggerHaptic('medium');
        setMessages((prev) => {
          if (prev.some((m) => m._id === newMsg._id)) return prev;
          return [...prev, newMsg];
        });
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      } else if (data?.success) {
        triggerHaptic('medium');
        // Fallback: re-fetch messages to pick up the newly sent message
        setTimeout(() => fetchMessages(1, false, true), 300);
      }

      setInputText('');
      setReplyTo(null);
      Keyboard.dismiss();

      // Stop typing
      if (socketRef.current) {
        socketRef.current.emit('typing_stop', {
          divisionId,
          channelType: activeChannel,
          userId: user?._id || user?.id,
        });
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not send message');
    } finally {
      setSending(false);
    }
  };

  // ─── TYPING INDICATOR ────────────────────────────────────────────
  const handleTyping = (text) => {
    setInputText(text);
    if (socketRef.current && activeChannel === 'public') {
      socketRef.current.emit('typing_start', {
        divisionId,
        channelType: activeChannel,
        userId: user?._id || user?.id,
        userName: user?.name || 'Classmate',
      });
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => {
        socketRef.current.emit('typing_stop', {
          divisionId,
          channelType: activeChannel,
          userId: user?._id || user?.id,
        });
      }, 2000);
    }
  };

  // ─── REACTIONS ────────────────────────────────────────────────────
  const handleReaction = async (messageId, emoji) => {
    try {
      triggerHaptic('light');
      const { data } = await api.post(`/chat/${messageId}/reaction`, { emoji });
      if (data?.success && data?.reactions) {
        setMessages((prev) =>
          prev.map((m) => (m._id === messageId ? { ...m, reactions: data.reactions } : m))
        );
      }
      setShowReactionPicker(false);
      setActionMessage(null);
    } catch (err) {
      console.error('Reaction error:', err.message);
    }
  };

  // ─── DELETE ───────────────────────────────────────────────────────
  const handleDeleteMessage = async (messageId) => {
    Alert.alert('Delete Message', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            triggerHaptic('heavy');
            await api.delete(`/chat/${messageId}`);
            setMessages((prev) =>
              prev.map((m) =>
                m._id === messageId ? { ...m, isDeleted: true, message: 'This message was deleted' } : m
              )
            );
            setActionMessage(null);
          } catch (err) {
            Alert.alert('Error', 'Could not delete message');
          }
        },
      },
    ]);
  };

  // ─── PIN / UNPIN ─────────────────────────────────────────────────
  const handleTogglePin = async (messageId) => {
    try {
      const { data } = await api.put(`/chat/${messageId}/pin`);
      if (data?.success) {
        setMessages((prev) =>
          prev.map((m) => (m._id === messageId ? { ...m, isPinned: data.isPinned } : m))
        );
      }
      setActionMessage(null);
    } catch (err) {
      Alert.alert('Error', 'Could not pin/unpin message');
    }
  };

  // ─── SHARE NOTE ──────────────────────────────────────────────────
  const handleShareNote = async (note) => {
    setShowNotePicker(false);
    await handleSendMessage(note._id);
  };

  // ─── ROLE COLOR ──────────────────────────────────────────────────
  const getRoleColor = (r) => {
    switch (r) {
      case 'cr': return colors.crSecondary;
      case 'lr': return colors.lrPrimary;
      case 'superadmin': return colors.adminPrimary;
      default: return colors.studentPrimary;
    }
  };

  // ─── DATE SEPARATOR ──────────────────────────────────────────────
  const getDateLabel = (dateStr) => {
    if (!dateStr) return 'Today';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Today';
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  // ─── RENDER MESSAGE ITEM ─────────────────────────────────────────
  const renderMessage = ({ item, index }) => {
    if (!item) return null;

    const senderObj = typeof item.senderId === 'object' && item.senderId !== null ? item.senderId : null;
    const senderIdStr = senderObj ? senderObj._id : item.senderId;
    const currentUserId = user?._id || user?.id;
    const isOwn = senderIdStr && currentUserId ? senderIdStr.toString() === currentUserId.toString() : false;

    const senderName = senderObj?.name || (isOwn ? user?.name : 'Classmate') || 'User';
    const senderRole = senderObj?.role || item.senderRole || 'student';
    const senderInitial = (senderName?.[0] || '?').toUpperCase();

    // Date separator
    let showDateSep = false;
    if (index === 0) {
      showDateSep = true;
    } else {
      const prev = messages[index - 1];
      if (prev?.createdAt && item.createdAt) {
        const prevDate = new Date(prev.createdAt).toDateString();
        const currDate = new Date(item.createdAt).toDateString();
        if (prevDate !== currDate) showDateSep = true;
      }
    }

    return (
      <View key={item._id || index}>
        {showDateSep && (
          <View style={styles.dateSeparator}>
            <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dateText, { color: colors.textMuted }]}>{getDateLabel(item.createdAt)}</Text>
            <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          onLongPress={() => setActionMessage(item)}
          style={[styles.msgRow, isOwn && styles.msgRowOwn]}
        >
          {/* Avatar */}
          {!isOwn && (
            <View style={[styles.avatar, { backgroundColor: getRoleColor(senderRole) + '25' }]}>
              <Text style={[styles.avatarText, { color: getRoleColor(senderRole) }]}>
                {senderInitial}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.msgBubble,
              isOwn
                ? [styles.msgBubbleOwn, { backgroundColor: colors.primary }]
                : [
                    styles.msgBubbleOther,
                    {
                      backgroundColor: colors.cardSolid,
                      borderColor: colors.border,
                    },
                  ],
            ]}
          >
            {/* Sender name + role badge (not own) */}
            {!isOwn && (
              <View style={styles.senderRow}>
                <Text style={[styles.senderName, { color: getRoleColor(senderRole) }]}>
                  {senderName}
                </Text>
                {(senderRole === 'cr' || senderRole === 'lr') && (
                  <View style={[styles.roleBadge, { backgroundColor: getRoleColor(senderRole) + '25' }]}>
                    <Text style={[styles.roleBadgeText, { color: getRoleColor(senderRole) }]}>
                      {senderRole.toUpperCase()}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Pinned indicator */}
            {item.isPinned && (
              <View style={styles.pinnedBadge}>
                <Ionicons name="pin" size={10} color={colors.warning} />
                <Text style={[styles.pinnedBadgeText, { color: colors.warning }]}>Pinned</Text>
              </View>
            )}

            {/* Reply preview */}
            {item.replyTo && (
              <View style={[styles.replyPreview, { backgroundColor: colors.cardSecondary }]}>
                <View style={[styles.replyBar, { backgroundColor: colors.primary }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.replyName, { color: colors.primary }]}>{item.replyTo.senderName || 'User'}</Text>
                  <Text style={[styles.replyText, { color: colors.textMuted }]} numberOfLines={1}>{item.replyTo.preview}</Text>
                </View>
              </View>
            )}

            {/* Message text or deleted */}
            {item.isDeleted ? (
              <Text style={[styles.deletedText, { color: colors.textMuted }]}>🚫 This message was deleted</Text>
            ) : (
              <Text
                style={[
                  styles.msgText,
                  { color: isOwn ? '#FFFFFF' : colors.textPrimary },
                ]}
              >
                {item.message}
              </Text>
            )}

            {/* Note link card */}
            {item.noteLink && !item.isDeleted && (
              <View
                style={[
                  styles.noteCard,
                  {
                    backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.15)' : 'rgba(90, 75, 218, 0.08)',
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.noteCardHeader}>
                  <Ionicons name="document-text" size={16} color={colors.primary} />
                  <Text style={[styles.noteCardTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.noteLink.title || 'Attached Document'}
                  </Text>
                </View>
                <Text style={[styles.noteCardMeta, { color: colors.textSecondary }]}>
                  {item.noteLink.subjectName} • Unit {item.noteLink.unit} • {item.noteLink.fileType?.toUpperCase()}
                  {item.noteLink.fileSize ? ` • ${item.noteLink.fileSize}` : ''}
                </Text>
                <TouchableOpacity style={[styles.noteCardBtn, { backgroundColor: colors.primary }]}>
                  <Ionicons name="download-outline" size={14} color="#FFF" />
                  <Text style={styles.noteCardBtnText}>Download</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Timestamp + edited */}
            <View style={styles.timeRow}>
              <Text style={[styles.timeText, { color: isOwn ? 'rgba(255, 255, 255, 0.7)' : colors.textMuted }]}>
                {formatTime(item.createdAt)}
              </Text>
              {item.isEdited && <Text style={[styles.editedText, { color: colors.textMuted }]}>(edited)</Text>}
            </View>

            {/* Reactions */}
            {item.reactions?.length > 0 && (
              <View style={styles.reactionsRow}>
                {aggregateReactions(item.reactions).map((r, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.reactionChip,
                      { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                      r.userReacted && [styles.reactionChipActive, { borderColor: colors.primary, backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.25)' : 'rgba(90, 75, 218, 0.12)' }],
                    ]}
                    onPress={() => handleReaction(item._id, r.emoji)}
                  >
                    <Text style={styles.reactionEmoji}>{r.emoji}</Text>
                    <Text style={[styles.reactionCount, { color: colors.textSecondary }]}>{r.count}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  // ─── AGGREGATE REACTIONS ──────────────────────────────────────────
  const aggregateReactions = (reactions) => {
    if (!Array.isArray(reactions)) return [];
    const map = {};
    reactions.forEach((r) => {
      if (!r || !r.emoji) return;
      if (!map[r.emoji]) map[r.emoji] = { emoji: r.emoji, count: 0, userReacted: false };
      map[r.emoji].count++;
      const rUserId = typeof r.userId === 'object' ? r.userId?._id : r.userId;
      const curId = user?._id || user?.id;
      if (rUserId && curId && rUserId.toString() === curId.toString()) {
        map[r.emoji].userReacted = true;
      }
    });
    return Object.values(map);
  };

  // ─── THREAD LIST RENDER (CR/LR inbox) ─────────────────────────────
  const renderThreadItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.threadItem,
        {
          backgroundColor: colors.cardSolid,
          borderColor: colors.border,
        },
      ]}
      onPress={() => setSelectedThread(item)}
    >
      <View style={[styles.avatar, { backgroundColor: colors.studentPrimary + '25' }]}>
        <Text style={[styles.avatarText, { color: colors.studentPrimary }]}>
          {item.student?.name?.[0]?.toUpperCase() || '?'}
        </Text>
      </View>
      <View style={styles.threadInfo}>
        <Text style={[styles.threadName, { color: colors.textPrimary }]}>{item.student?.name || 'Student'}</Text>
        <Text style={[styles.threadRollNo, { color: colors.textMuted }]}>{item.student?.rollNo}</Text>
        <Text style={[styles.threadLastMsg, { color: colors.textSecondary }]} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
      <View style={styles.threadMeta}>
        <Text style={[styles.threadTime, { color: colors.textMuted }]}>{formatTime(item.lastMessageTime)}</Text>
        <View style={[styles.threadCount, { backgroundColor: colors.crSecondary }]}>
          <Text style={styles.threadCountText}>{item.messageCount || 1}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // ─── PRIVATE CHANNEL: Show thread list or messages ────────────────
  const isPrivateChannel = activeChannel === 'cr_private' || activeChannel === 'lr_private';
  const showThreadList = isPrivateChannel && isCRorLR && !selectedThread;

  // ─── MAIN RENDER ──────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Channel Tabs */}
      <View
        style={[
          styles.channelTabs,
          {
            backgroundColor: colors.backgroundSecondary,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {CHANNELS.map((ch) => {
          const isActive = activeChannel === ch.id;
          return (
            <TouchableOpacity
              key={ch.id}
              style={[
                styles.channelTab,
                isActive && [
                  styles.channelTabActive,
                  {
                    backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(90, 75, 218, 0.12)',
                    borderColor: colors.primary,
                  },
                ],
              ]}
              onPress={() => {
                if (activeChannel !== ch.id) {
                  triggerHaptic('light');
                }
                setActiveChannel(ch.id);
              }}
            >
              <Text style={styles.channelEmoji}>{ch.emoji}</Text>
              <Text
                style={[
                  styles.channelLabel,
                  { color: isActive ? colors.primary : colors.textMuted },
                  isActive && styles.channelLabelActive,
                ]}
              >
                {ch.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Toolbar: Search + Pinned */}
      <View
        style={[
          styles.toolbar,
          {
            backgroundColor: colors.backgroundSecondary,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {showSearch ? (
          <View style={[styles.searchBar, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
            <Ionicons name="search" size={16} color={colors.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Search messages..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={() => fetchMessages(1)}
              returnKeyType="search"
            />
            <TouchableOpacity onPress={() => { setShowSearch(false); setSearchQuery(''); fetchMessages(1); }}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.toolbarRow}>
            {selectedThread && (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => setSelectedThread(null)}
              >
                <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            )}
            <Text style={[styles.toolbarTitle, { color: colors.textPrimary }]}>
              {showThreadList
                ? `${activeChannel === 'cr_private' ? 'CR' : 'LR'} Inbox`
                : selectedThread
                  ? selectedThread.student?.name || 'Private Chat'
                  : CHANNELS.find((c) => c.id === activeChannel)?.label || 'Chat'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => setShowSearch(true)}>
                <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
              {activeChannel === 'public' && (
                <TouchableOpacity
                  onPress={() => {
                    fetchPinnedMessages();
                    setShowPinned(true);
                  }}
                >
                  <Ionicons name="pin-outline" size={20} color={colors.warning} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Typing indicator */}
      {typingUsers.length > 0 && (
        <View style={[styles.typingBar, { backgroundColor: colors.backgroundSecondary }]}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.typingText, { color: colors.textMuted }]}>
            {typingUsers.map((u) => u.userName).join(', ')} typing...
          </Text>
        </View>
      )}

      {/* Content Area */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : showThreadList ? (
        // Thread List (CR/LR inbox)
        loadingThreads ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : threads.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="chatbubbles-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No conversations yet</Text>
          </View>
        ) : (
          <FlatList
            data={threads}
            keyExtractor={(item, index) => item.studentId?.toString() || `thread-${index}`}
            renderItem={renderThreadItem}
            contentContainerStyle={{ padding: spacing.md }}
          />
        )
      ) : messages.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="chatbubble-ellipses-outline" size={52} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textPrimary }]}>Start the conversation!</Text>
          <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
            {activeChannel === 'public'
              ? 'Send a message to your division classmates'
              : `Send a message to your ${activeChannel === 'cr_private' ? 'CR' : 'LR'}`}
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => item?._id || `msg-${index}`}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: spacing.sm, paddingBottom: 10 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={
            hasMore ? (
              <TouchableOpacity
                style={[styles.loadMoreBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                onPress={() => fetchMessages(page + 1, true)}
              >
                {loadingMore ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Text style={[styles.loadMoreText, { color: colors.primary }]}>Load older messages</Text>
                )}
              </TouchableOpacity>
            ) : null
          }
        />
      )}

      {/* Message Input Bar */}
      {!showThreadList && (
        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: colors.backgroundSecondary,
              borderTopColor: colors.border,
            },
          ]}
        >
          {/* Reply preview */}
          {replyTo && (
            <View style={[styles.replyBar2, { backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.15)' : 'rgba(90, 75, 218, 0.1)' }]}>
              <Ionicons name="arrow-undo" size={14} color={colors.primary} />
              <Text style={[styles.replyBar2Text, { color: colors.primary }]} numberOfLines={1}>
                Replying to {replyTo.senderId?.name || 'User'}
              </Text>
              <TouchableOpacity onPress={() => setReplyTo(null)}>
                <Ionicons name="close" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.inputRow}>
            <TouchableOpacity
              style={styles.attachBtn}
              onPress={() => {
                fetchNotes();
                setShowNotePicker(true);
              }}
            >
              <Ionicons name="document-attach-outline" size={22} color={colors.primary} />
            </TouchableOpacity>

            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="Type a message..."
              placeholderTextColor={colors.textMuted}
              value={inputText}
              onChangeText={handleTyping}
              multiline
              maxLength={2000}
            />

            <TouchableOpacity
              style={[
                styles.sendBtn,
                { backgroundColor: colors.primary },
                (!inputText.trim() || sending) && styles.sendBtnDisabled,
              ]}
              onPress={() => handleSendMessage()}
              disabled={!inputText.trim() || sending}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Ionicons name="send" size={18} color="#FFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ─── ACTION MENU MODAL ─────────────────────────────────────── */}
      <Modal visible={!!actionMessage} transparent animationType="fade" onRequestClose={() => setActionMessage(null)}>
        <TouchableOpacity
          style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
          activeOpacity={1}
          onPress={() => setActionMessage(null)}
        >
          <View style={[styles.actionMenu, { backgroundColor: colors.cardSolid, borderTopColor: colors.border }]}>
            <Text style={[styles.actionMenuTitle, { color: colors.textPrimary }]}>Message Actions</Text>

            {/* Emoji row */}
            <View style={[styles.emojiRow, { backgroundColor: colors.cardSecondary }]}>
              {EMOJI_REACTIONS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={styles.emojiBtn}
                  onPress={() => handleReaction(actionMessage._id, emoji)}
                >
                  <Text style={{ fontSize: 22 }}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.actionItem, { borderTopColor: colors.border }]}
              onPress={() => { setReplyTo(actionMessage); setActionMessage(null); }}
            >
              <Ionicons name="arrow-undo-outline" size={20} color={colors.textSecondary} />
              <Text style={[styles.actionText, { color: colors.textPrimary }]}>Reply</Text>
            </TouchableOpacity>

            {(actionMessage?.senderId?._id === (user?._id || user?.id) || actionMessage?.senderId === (user?._id || user?.id)) && !actionMessage?.isDeleted && (
              <TouchableOpacity
                style={[styles.actionItem, { borderTopColor: colors.border }]}
                onPress={() => { handleDeleteMessage(actionMessage._id); }}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
                <Text style={[styles.actionText, { color: colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            )}

            {isCRorLR && (
              <>
                <TouchableOpacity
                  style={[styles.actionItem, { borderTopColor: colors.border }]}
                  onPress={() => handleTogglePin(actionMessage._id)}
                >
                  <Ionicons name="pin-outline" size={20} color={colors.warning} />
                  <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                    {actionMessage?.isPinned ? 'Unpin' : 'Pin'}
                  </Text>
                </TouchableOpacity>

                {actionMessage?.senderId?._id !== (user?._id || user?.id) && actionMessage?.senderId !== (user?._id || user?.id) && !actionMessage?.isDeleted && (
                  <TouchableOpacity
                    style={[styles.actionItem, { borderTopColor: colors.border }]}
                    onPress={() => { handleDeleteMessage(actionMessage._id); }}
                  >
                    <Ionicons name="shield-outline" size={20} color={colors.danger} />
                    <Text style={[styles.actionText, { color: colors.danger }]}>Moderate (Delete)</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ─── PINNED MESSAGES MODAL ─────────────────────────────────── */}
      <Modal visible={showPinned} transparent animationType="slide" onRequestClose={() => setShowPinned(false)}>
        <View style={[styles.pinnedModal, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
          <View style={[styles.pinnedHeader, { borderBottomColor: colors.border }]}>
            <Ionicons name="pin" size={20} color={colors.warning} />
            <Text style={[styles.pinnedTitle, { color: colors.textPrimary }]}>Pinned Messages</Text>
            <TouchableOpacity onPress={() => setShowPinned(false)}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.md }}>
            {pinnedMessages.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No pinned messages</Text>
            ) : (
              pinnedMessages.map((msg) => (
                <View key={msg._id} style={[styles.pinnedItem, { backgroundColor: colors.cardSecondary }]}>
                  <Text style={[styles.pinnedSender, { color: colors.primary }]}>{msg.senderId?.name || 'User'}</Text>
                  <Text style={[styles.pinnedMsg, { color: colors.textPrimary }]}>{msg.message}</Text>
                  <Text style={[styles.pinnedTime, { color: colors.textMuted }]}>{formatTime(msg.createdAt)}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* ─── NOTE PICKER MODAL ─────────────────────────────────────── */}
      <Modal visible={showNotePicker} transparent animationType="slide" onRequestClose={() => setShowNotePicker(false)}>
        <View style={[styles.notePickerModal, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
          <View style={[styles.notePickerHeader, { borderBottomColor: colors.border }]}>
            <Ionicons name="document-text" size={20} color={colors.primary} />
            <Text style={[styles.notePickerTitle, { color: colors.textPrimary }]}>Share a Note</Text>
            <TouchableOpacity onPress={() => setShowNotePicker(false)}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          {loadingNotes ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : notes.length === 0 ? (
            <View style={styles.centered}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No notes available</Text>
            </View>
          ) : (
            <FlatList
              data={notes}
              keyExtractor={(n) => n._id}
              contentContainerStyle={{ padding: spacing.md }}
              renderItem={({ item: note }) => (
                <TouchableOpacity
                  style={[styles.notePickerItem, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}
                  onPress={() => handleShareNote(note)}
                >
                  <Ionicons
                    name={note.fileType === 'pdf' ? 'document' : 'document-text'}
                    size={24}
                    color={colors.primary}
                  />
                  <View style={styles.notePickerInfo}>
                    <Text style={[styles.notePickerName, { color: colors.textPrimary }]} numberOfLines={1}>{note.title}</Text>
                    <Text style={[styles.notePickerMeta, { color: colors.textSecondary }]}>
                      {note.subjectId?.name || 'Subject'} • Unit {note.unit}
                      {note.fileSize ? ` • ${note.fileSize}` : ''}
                    </Text>
                  </View>
                  <Ionicons name="share-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

// ─── STYLES ────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  // Channel tabs
  channelTabs: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 6,
    borderBottomWidth: 1,
  },
  channelTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: 'transparent',
    gap: 4,
  },
  channelTabActive: {
    borderWidth: 1,
  },
  channelEmoji: {
    fontSize: 14,
  },
  channelLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  channelLabelActive: {
    fontWeight: '800',
  },

  // Toolbar
  toolbar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toolbarTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  backBtn: {
    padding: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 4,
  },

  // Typing
  typingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    gap: 6,
  },
  typingText: {
    fontSize: 11,
    fontStyle: 'italic',
  },

  // Messages
  msgRow: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingHorizontal: 4,
    alignItems: 'flex-end',
  },
  msgRowOwn: {
    flexDirection: 'row-reverse',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
  },
  msgBubble: {
    maxWidth: '75%',
    padding: 10,
    borderRadius: 14,
  },
  msgBubbleOwn: {
    borderBottomRightRadius: 4,
  },
  msgBubbleOther: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  senderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '700',
  },
  roleBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  roleBadgeText: {
    fontSize: 9,
    fontWeight: '800',
  },
  pinnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 3,
  },
  pinnedBadgeText: {
    fontSize: 9,
    fontWeight: '600',
  },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    padding: 6,
    marginBottom: 4,
    gap: 6,
  },
  replyBar: {
    width: 3,
    height: '100%',
    borderRadius: 2,
  },
  replyName: {
    fontSize: 10,
    fontWeight: '700',
  },
  replyText: {
    fontSize: 10,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
  },
  deletedText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  timeText: {
    fontSize: 10,
  },
  editedText: {
    fontSize: 9,
    fontStyle: 'italic',
  },

  // Note card
  noteCard: {
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    borderWidth: 1,
  },
  noteCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  noteCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  noteCardMeta: {
    fontSize: 11,
    marginBottom: 6,
  },
  noteCardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  noteCardBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFF',
  },

  // Reactions
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  reactionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    gap: 3,
  },
  reactionChipActive: {
    borderWidth: 1,
  },
  reactionEmoji: {
    fontSize: 14,
  },
  reactionCount: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Date separator
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 10,
  },
  dateLine: {
    flex: 1,
    height: 1,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Empty state
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },

  // Load more
  loadMoreBtn: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  loadMoreText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Input bar
  inputContainer: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  replyBar2: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 6,
  },
  replyBar2Text: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  attachBtn: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },

  // Thread list
  threadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    gap: 10,
  },
  threadInfo: {
    flex: 1,
  },
  threadName: {
    fontSize: 14,
    fontWeight: '700',
  },
  threadRollNo: {
    fontSize: 11,
    marginTop: 1,
  },
  threadLastMsg: {
    fontSize: 12,
    marginTop: 3,
  },
  threadMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  threadTime: {
    fontSize: 10,
  },
  threadCount: {
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  threadCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
  },

  // Modals
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  actionMenu: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 30,
    borderTopWidth: 1,
  },
  actionMenuTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  emojiBtn: {
    padding: 6,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '500',
  },

  // Pinned modal
  pinnedModal: {
    flex: 1,
    marginTop: 60,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
  },
  pinnedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  pinnedTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  pinnedItem: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FBBF24',
  },
  pinnedSender: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  pinnedMsg: {
    fontSize: 14,
  },
  pinnedTime: {
    fontSize: 10,
    marginTop: 4,
  },

  // Note picker modal
  notePickerModal: {
    flex: 1,
    marginTop: 80,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
  },
  notePickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  notePickerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  notePickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    gap: 10,
  },
  notePickerInfo: {
    flex: 1,
  },
  notePickerName: {
    fontSize: 14,
    fontWeight: '600',
  },
  notePickerMeta: {
    fontSize: 11,
    marginTop: 2,
  },
});

export default CommunicationScreen;
