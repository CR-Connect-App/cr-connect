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
import api, { SERVER_URL } from '../../services/api';
import { colors, typography, spacing } from '../../theme/colors';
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

  const divisionId = user?.divisionId?._id || user?.divisionId;

  // ─── SOCKET.IO CONNECTION ─────────────────────────────────────────
  useEffect(() => {
    if (!divisionId) return;

    const socket = io(SERVER_URL, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_division_chat', divisionId);
    });

    socket.on('new_chat_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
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

    socket.on('user_typing', ({ userId, userName }) => {
      setTypingUsers((prev) => {
        if (prev.find((u) => u.userId === userId)) return prev;
        return [...prev, { userId, userName }];
      });
    });

    socket.on('user_stopped_typing', ({ userId }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    });

    return () => {
      socket.emit('leave_division_chat', divisionId);
      socket.disconnect();
    };
  }, [divisionId]);

  // ─── FETCH MESSAGES ───────────────────────────────────────────────
  const fetchMessages = useCallback(
    async (pageNum = 1, append = false) => {
      try {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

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
        if (data.success) {
          if (append) {
            setMessages((prev) => [...data.messages, ...prev]);
          } else {
            setMessages(data.messages);
          }
          setHasMore(data.pagination.hasMore);
          setPage(pageNum);
        }
      } catch (err) {
        console.error('Error fetching chat messages:', err.message);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeChannel, searchQuery, selectedThread, isCRorLR]
  );

  // ─── FETCH THREADS (CR/LR inbox) ─────────────────────────────────
  const fetchThreads = useCallback(async () => {
    if (!isCRorLR) return;
    setLoadingThreads(true);
    try {
      const { data } = await api.get('/chat/threads', {
        params: { channelType: activeChannel },
      });
      if (data.success) setThreads(data.threads);
    } catch (err) {
      console.error('Error fetching threads:', err.message);
    } finally {
      setLoadingThreads(false);
    }
  }, [activeChannel, isCRorLR]);

  // ─── FETCH PINNED MESSAGES ────────────────────────────────────────
  const fetchPinnedMessages = async () => {
    try {
      const { data } = await api.get('/chat', {
        params: { channelType: activeChannel, pinnedOnly: 'true' },
      });
      if (data.success) setPinnedMessages(data.messages);
    } catch (err) {
      console.error('Error fetching pinned:', err.message);
    }
  };

  // ─── FETCH NOTES (for note picker) ────────────────────────────────
  const fetchNotes = async () => {
    setLoadingNotes(true);
    try {
      const { data } = await api.get('/notes');
      if (data.success) setNotes(data.notes || []);
    } catch (err) {
      console.error('Error fetching notes:', err.message);
    } finally {
      setLoadingNotes(false);
    }
  };

  // ─── EFFECT: Channel change ───────────────────────────────────────
  useEffect(() => {
    setSelectedThread(null);
    setMessages([]);
    setSearchQuery('');
    setShowSearch(false);

    if ((activeChannel === 'cr_private' || activeChannel === 'lr_private') && isCRorLR) {
      fetchThreads();
    } else {
      fetchMessages(1);
    }
  }, [activeChannel]);

  // ─── EFFECT: Thread selected ──────────────────────────────────────
  useEffect(() => {
    if (selectedThread) {
      fetchMessages(1);
    }
  }, [selectedThread]);

  // ─── EFFECT: Student viewing private channel ──────────────────────
  useEffect(() => {
    if ((activeChannel === 'cr_private' || activeChannel === 'lr_private') && !isCRorLR) {
      fetchMessages(1);
    }
  }, [activeChannel, isCRorLR]);

  // ─── SEND MESSAGE ────────────────────────────────────────────────
  const handleSendMessage = async (noteId = null) => {
    if (!inputText.trim() && !noteId) return;
    setSending(true);

    try {
      const body = {
        channelType: activeChannel,
        message: inputText.trim(),
      };

      if (noteId) body.noteId = noteId;
      if (replyTo) body.replyTo = replyTo._id;

      // Private: if CR/LR replying to a student
      if ((activeChannel === 'cr_private' || activeChannel === 'lr_private') && isCRorLR && selectedThread) {
        body.receiverId = selectedThread.studentId;
      }

      await api.post('/chat', body);
      setInputText('');
      setReplyTo(null);
      Keyboard.dismiss();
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
        userId: user._id,
        userName: user.name,
      });
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => {
        socketRef.current.emit('typing_stop', {
          divisionId,
          channelType: activeChannel,
          userId: user._id,
        });
      }, 2000);
    }
  };

  // ─── REACTIONS ────────────────────────────────────────────────────
  const handleReaction = async (messageId, emoji) => {
    try {
      await api.post(`/chat/${messageId}/reaction`, { emoji });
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
            await api.delete(`/chat/${messageId}`);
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
      await api.put(`/chat/${messageId}/pin`);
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
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  // ─── RENDER MESSAGE ITEM ─────────────────────────────────────────
  const renderMessage = ({ item, index }) => {
    const isOwn = item.senderId?._id === user?._id;
    const sender = item.senderId;

    // Date separator
    let showDateSep = false;
    if (index === 0) {
      showDateSep = true;
    } else {
      const prevDate = new Date(messages[index - 1]?.createdAt).toDateString();
      const currDate = new Date(item.createdAt).toDateString();
      if (prevDate !== currDate) showDateSep = true;
    }

    return (
      <View>
        {showDateSep && (
          <View style={styles.dateSeparator}>
            <View style={styles.dateLine} />
            <Text style={styles.dateText}>{getDateLabel(item.createdAt)}</Text>
            <View style={styles.dateLine} />
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          onLongPress={() => setActionMessage(item)}
          style={[styles.msgRow, isOwn && styles.msgRowOwn]}
        >
          {/* Avatar */}
          {!isOwn && (
            <View style={[styles.avatar, { backgroundColor: getRoleColor(sender?.role) + '30' }]}>
              <Text style={[styles.avatarText, { color: getRoleColor(sender?.role) }]}>
                {sender?.name?.[0]?.toUpperCase() || '?'}
              </Text>
            </View>
          )}

          <View style={[styles.msgBubble, isOwn ? styles.msgBubbleOwn : styles.msgBubbleOther]}>
            {/* Sender name + role badge (not own) */}
            {!isOwn && (
              <View style={styles.senderRow}>
                <Text style={[styles.senderName, { color: getRoleColor(sender?.role) }]}>
                  {sender?.name || 'User'}
                </Text>
                {(sender?.role === 'cr' || sender?.role === 'lr') && (
                  <View style={[styles.roleBadge, { backgroundColor: getRoleColor(sender?.role) + '25' }]}>
                    <Text style={[styles.roleBadgeText, { color: getRoleColor(sender?.role) }]}>
                      {sender?.role?.toUpperCase()}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Pinned indicator */}
            {item.isPinned && (
              <View style={styles.pinnedBadge}>
                <Ionicons name="pin" size={10} color={colors.warning} />
                <Text style={styles.pinnedBadgeText}>Pinned</Text>
              </View>
            )}

            {/* Reply preview */}
            {item.replyTo && (
              <View style={styles.replyPreview}>
                <View style={styles.replyBar} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.replyName}>{item.replyTo.senderName}</Text>
                  <Text style={styles.replyText} numberOfLines={1}>{item.replyTo.preview}</Text>
                </View>
              </View>
            )}

            {/* Message text or deleted */}
            {item.isDeleted ? (
              <Text style={styles.deletedText}>🚫 This message was deleted</Text>
            ) : (
              <Text style={[styles.msgText, isOwn && styles.msgTextOwn]}>{item.message}</Text>
            )}

            {/* Note link card */}
            {item.noteLink && !item.isDeleted && (
              <View style={styles.noteCard}>
                <View style={styles.noteCardHeader}>
                  <Ionicons name="document-text" size={16} color={colors.crSecondary} />
                  <Text style={styles.noteCardTitle} numberOfLines={1}>{item.noteLink.title}</Text>
                </View>
                <Text style={styles.noteCardMeta}>
                  {item.noteLink.subjectName} • Unit {item.noteLink.unit} • {item.noteLink.fileType?.toUpperCase()}
                  {item.noteLink.fileSize ? ` • ${item.noteLink.fileSize}` : ''}
                </Text>
                <TouchableOpacity style={styles.noteCardBtn}>
                  <Ionicons name="download-outline" size={14} color="#FFF" />
                  <Text style={styles.noteCardBtnText}>Download</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Timestamp + edited */}
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(item.createdAt)}</Text>
              {item.isEdited && <Text style={styles.editedText}>(edited)</Text>}
            </View>

            {/* Reactions */}
            {item.reactions?.length > 0 && (
              <View style={styles.reactionsRow}>
                {aggregateReactions(item.reactions).map((r, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.reactionChip,
                      r.userReacted && styles.reactionChipActive,
                    ]}
                    onPress={() => handleReaction(item._id, r.emoji)}
                  >
                    <Text style={styles.reactionEmoji}>{r.emoji}</Text>
                    <Text style={styles.reactionCount}>{r.count}</Text>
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
    const map = {};
    reactions.forEach((r) => {
      if (!map[r.emoji]) map[r.emoji] = { emoji: r.emoji, count: 0, userReacted: false };
      map[r.emoji].count++;
      if (r.userId === user?._id) map[r.emoji].userReacted = true;
    });
    return Object.values(map);
  };

  // ─── THREAD LIST RENDER (CR/LR inbox) ─────────────────────────────
  const renderThreadItem = ({ item }) => (
    <TouchableOpacity
      style={styles.threadItem}
      onPress={() => setSelectedThread(item)}
    >
      <View style={[styles.avatar, { backgroundColor: colors.studentPrimary + '25' }]}>
        <Text style={[styles.avatarText, { color: colors.studentPrimary }]}>
          {item.student?.name?.[0]?.toUpperCase() || '?'}
        </Text>
      </View>
      <View style={styles.threadInfo}>
        <Text style={styles.threadName}>{item.student?.name || 'Student'}</Text>
        <Text style={styles.threadRollNo}>{item.student?.rollNo}</Text>
        <Text style={styles.threadLastMsg} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
      <View style={styles.threadMeta}>
        <Text style={styles.threadTime}>{formatTime(item.lastMessageTime)}</Text>
        <View style={styles.threadCount}>
          <Text style={styles.threadCountText}>{item.messageCount}</Text>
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
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Channel Tabs */}
      <View style={styles.channelTabs}>
        {CHANNELS.map((ch) => {
          const isActive = activeChannel === ch.id;
          return (
            <TouchableOpacity
              key={ch.id}
              style={[styles.channelTab, isActive && styles.channelTabActive]}
              onPress={() => setActiveChannel(ch.id)}
            >
              <Text style={styles.channelEmoji}>{ch.emoji}</Text>
              <Text style={[styles.channelLabel, isActive && styles.channelLabelActive]}>
                {ch.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Toolbar: Search + Pinned */}
      <View style={styles.toolbar}>
        {showSearch ? (
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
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
            <Text style={styles.toolbarTitle}>
              {showThreadList
                ? `${activeChannel === 'cr_private' ? 'CR' : 'LR'} Inbox`
                : selectedThread
                  ? selectedThread.student?.name || 'Private Chat'
                  : CHANNELS.find((c) => c.id === activeChannel)?.label}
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
        <View style={styles.typingBar}>
          <ActivityIndicator size="small" color={colors.crSecondary} />
          <Text style={styles.typingText}>
            {typingUsers.map((u) => u.userName).join(', ')} typing...
          </Text>
        </View>
      )}

      {/* Content Area */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.crSecondary} />
        </View>
      ) : showThreadList ? (
        // Thread List (CR/LR inbox)
        loadingThreads ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.crSecondary} />
          </View>
        ) : threads.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="chatbubbles-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No conversations yet</Text>
          </View>
        ) : (
          <FlatList
            data={threads}
            keyExtractor={(item) => item.studentId?.toString()}
            renderItem={renderThreadItem}
            contentContainerStyle={{ padding: spacing.md }}
          />
        )
      ) : messages.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="chatbubble-ellipses-outline" size={52} color={colors.textMuted} />
          <Text style={styles.emptyText}>Start the conversation!</Text>
          <Text style={styles.emptySubtext}>
            {activeChannel === 'public'
              ? 'Send a message to your division classmates'
              : `Send a message to your ${activeChannel === 'cr_private' ? 'CR' : 'LR'}`}
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item._id}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: spacing.sm, paddingBottom: 10 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={
            hasMore ? (
              <TouchableOpacity
                style={styles.loadMoreBtn}
                onPress={() => fetchMessages(page + 1, true)}
              >
                {loadingMore ? (
                  <ActivityIndicator size="small" color={colors.crSecondary} />
                ) : (
                  <Text style={styles.loadMoreText}>Load older messages</Text>
                )}
              </TouchableOpacity>
            ) : null
          }
        />
      )}

      {/* Message Input Bar */}
      {!showThreadList && (
        <View style={styles.inputContainer}>
          {/* Reply preview */}
          {replyTo && (
            <View style={styles.replyBar2}>
              <Ionicons name="arrow-undo" size={14} color={colors.crSecondary} />
              <Text style={styles.replyBar2Text} numberOfLines={1}>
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
              <Ionicons name="document-attach-outline" size={22} color={colors.crSecondary} />
            </TouchableOpacity>

            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor={colors.textMuted}
              value={inputText}
              onChangeText={handleTyping}
              multiline
              maxLength={2000}
            />

            <TouchableOpacity
              style={[styles.sendBtn, (!inputText.trim() || sending) && styles.sendBtnDisabled]}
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
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setActionMessage(null)}>
          <View style={styles.actionMenu}>
            <Text style={styles.actionMenuTitle}>Message Actions</Text>

            {/* Emoji row */}
            <View style={styles.emojiRow}>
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
              style={styles.actionItem}
              onPress={() => { setReplyTo(actionMessage); setActionMessage(null); }}
            >
              <Ionicons name="arrow-undo-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.actionText}>Reply</Text>
            </TouchableOpacity>

            {actionMessage?.senderId?._id === user?._id && !actionMessage?.isDeleted && (
              <TouchableOpacity
                style={styles.actionItem}
                onPress={() => { handleDeleteMessage(actionMessage._id); }}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
                <Text style={[styles.actionText, { color: colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            )}

            {isCRorLR && (
              <>
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => handleTogglePin(actionMessage._id)}
                >
                  <Ionicons name="pin-outline" size={20} color={colors.warning} />
                  <Text style={styles.actionText}>{actionMessage?.isPinned ? 'Unpin' : 'Pin'}</Text>
                </TouchableOpacity>

                {actionMessage?.senderId?._id !== user?._id && !actionMessage?.isDeleted && (
                  <TouchableOpacity
                    style={styles.actionItem}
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
        <View style={styles.pinnedModal}>
          <View style={styles.pinnedHeader}>
            <Ionicons name="pin" size={20} color={colors.warning} />
            <Text style={styles.pinnedTitle}>Pinned Messages</Text>
            <TouchableOpacity onPress={() => setShowPinned(false)}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.md }}>
            {pinnedMessages.length === 0 ? (
              <Text style={styles.emptyText}>No pinned messages</Text>
            ) : (
              pinnedMessages.map((msg) => (
                <View key={msg._id} style={styles.pinnedItem}>
                  <Text style={styles.pinnedSender}>{msg.senderId?.name || 'User'}</Text>
                  <Text style={styles.pinnedMsg}>{msg.message}</Text>
                  <Text style={styles.pinnedTime}>{formatTime(msg.createdAt)}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* ─── NOTE PICKER MODAL ─────────────────────────────────────── */}
      <Modal visible={showNotePicker} transparent animationType="slide" onRequestClose={() => setShowNotePicker(false)}>
        <View style={styles.notePickerModal}>
          <View style={styles.notePickerHeader}>
            <Ionicons name="document-text" size={20} color={colors.crSecondary} />
            <Text style={styles.notePickerTitle}>Share a Note</Text>
            <TouchableOpacity onPress={() => setShowNotePicker(false)}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          {loadingNotes ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={colors.crSecondary} />
            </View>
          ) : notes.length === 0 ? (
            <View style={styles.centered}>
              <Text style={styles.emptyText}>No notes available</Text>
            </View>
          ) : (
            <FlatList
              data={notes}
              keyExtractor={(n) => n._id}
              contentContainerStyle={{ padding: spacing.md }}
              renderItem={({ item: note }) => (
                <TouchableOpacity
                  style={styles.notePickerItem}
                  onPress={() => handleShareNote(note)}
                >
                  <Ionicons
                    name={note.fileType === 'pdf' ? 'document' : 'document-text'}
                    size={24}
                    color={colors.crSecondary}
                  />
                  <View style={styles.notePickerInfo}>
                    <Text style={styles.notePickerName} numberOfLines={1}>{note.title}</Text>
                    <Text style={styles.notePickerMeta}>
                      {note.subjectId?.name || 'Subject'} • Unit {note.unit}
                      {note.fileSize ? ` • ${note.fileSize}` : ''}
                    </Text>
                  </View>
                  <Ionicons name="share-outline" size={20} color={colors.crSecondary} />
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
    backgroundColor: colors.background,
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
    backgroundColor: colors.cardSolid,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  channelTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: 'transparent',
    gap: 4,
  },
  channelTabActive: {
    backgroundColor: colors.crSecondary + '20',
    borderWidth: 1,
    borderColor: colors.crSecondary + '40',
  },
  channelEmoji: {
    fontSize: 14,
  },
  channelLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  channelLabelActive: {
    color: colors.crSecondary,
  },

  // Toolbar
  toolbar: {
    backgroundColor: colors.cardSolid,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toolbarTitle: {
    flex: 1,
    fontSize: typography.fontSizes.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  backBtn: {
    padding: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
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
    backgroundColor: colors.cardSolid,
  },
  typingText: {
    fontSize: 11,
    color: colors.textMuted,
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
    backgroundColor: colors.crSecondary + '30',
    borderBottomRightRadius: 4,
  },
  msgBubbleOther: {
    backgroundColor: colors.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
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
    color: colors.warning,
    fontWeight: '600',
  },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 6,
    padding: 6,
    marginBottom: 4,
    gap: 6,
  },
  replyBar: {
    width: 3,
    height: '100%',
    borderRadius: 2,
    backgroundColor: colors.crSecondary,
  },
  replyName: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.crSecondary,
  },
  replyText: {
    fontSize: 10,
    color: colors.textMuted,
  },
  msgText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  msgTextOwn: {
    color: colors.textPrimary,
  },
  deletedText: {
    fontSize: 13,
    color: colors.textMuted,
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
    color: colors.textMuted,
  },
  editedText: {
    fontSize: 9,
    color: colors.textMuted,
    fontStyle: 'italic',
  },

  // Note card
  noteCard: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.crSecondary + '30',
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
    color: colors.textPrimary,
    flex: 1,
  },
  noteCardMeta: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 6,
  },
  noteCardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.crSecondary,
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
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 3,
  },
  reactionChipActive: {
    backgroundColor: colors.crSecondary + '25',
    borderWidth: 1,
    borderColor: colors.crSecondary + '40',
  },
  reactionEmoji: {
    fontSize: 14,
  },
  reactionCount: {
    fontSize: 11,
    color: colors.textSecondary,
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
    backgroundColor: colors.border,
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },

  // Empty state
  emptyText: {
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },

  // Load more
  loadMoreBtn: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    marginBottom: 10,
  },
  loadMoreText: {
    fontSize: 12,
    color: colors.crSecondary,
    fontWeight: '600',
  },

  // Input bar
  inputContainer: {
    backgroundColor: colors.cardSolid,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  replyBar2: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.crSecondary + '15',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 6,
  },
  replyBar2Text: {
    flex: 1,
    fontSize: 12,
    color: colors.crSecondary,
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
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendBtn: {
    backgroundColor: colors.crSecondary,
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
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  threadInfo: {
    flex: 1,
  },
  threadName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  threadRollNo: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  threadLastMsg: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  threadMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  threadTime: {
    fontSize: 10,
    color: colors.textMuted,
  },
  threadCount: {
    backgroundColor: colors.crSecondary,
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
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  actionMenu: {
    backgroundColor: colors.cardSolid,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 30,
  },
  actionMenuTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 8,
    backgroundColor: colors.card,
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
    borderTopColor: colors.border,
  },
  actionText: {
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '500',
  },

  // Pinned modal
  pinnedModal: {
    flex: 1,
    backgroundColor: colors.background,
    marginTop: 60,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  pinnedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pinnedTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pinnedItem: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  pinnedSender: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.crSecondary,
    marginBottom: 2,
  },
  pinnedMsg: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  pinnedTime: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
  },

  // Note picker modal
  notePickerModal: {
    flex: 1,
    backgroundColor: colors.background,
    marginTop: 80,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  notePickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  notePickerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  notePickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  notePickerInfo: {
    flex: 1,
  },
  notePickerName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  notePickerMeta: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
});

export default CommunicationScreen;
