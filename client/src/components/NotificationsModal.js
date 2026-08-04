import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { colors } from '../theme/colors';
import GlassCard from './GlassCard';
import api from '../services/api';

export const NotificationsModal = ({ visible, onClose, onNavigate }) => {
  const { user } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      if (res.data && res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || (res.data.notifications || []).filter(n => !n.isRead).length);
      } else {
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (err) {
      console.warn('Could not fetch notifications:', err.message);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchNotifications();
    }
  }, [visible]);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    }
  };

  const markSingleRead = async (id, type) => {
    try {
      await api.put(`/notifications/${id}/read`);
    } catch (e) {}

    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));

    if (onNavigate) {
      if (type === 'announcement' || type === 'emergency') onNavigate('announcements');
      else if (type === 'note') onNavigate('notes');
      else if (type === 'chat') onNavigate('chat');
      else if (type === 'assignment') onNavigate('assignments');
      else if (type === 'poll') onNavigate('polls');
      else if (type === 'query') onNavigate('queries');
      else onNavigate('dashboard');
      onClose();
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'emergency':
        return { icon: 'warning', color: colors.danger, bg: 'rgba(239, 68, 68, 0.15)' };
      case 'announcement':
        return { icon: 'megaphone', color: colors.primary, bg: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(90, 75, 218, 0.15)' };
      case 'chat':
        return { icon: 'chatbubbles', color: '#0EA5E9', bg: 'rgba(14, 165, 233, 0.15)' };
      case 'assignment':
        return { icon: 'create', color: colors.warning, bg: 'rgba(231, 162, 58, 0.15)' };
      case 'note':
        return { icon: 'document-text', color: colors.success, bg: 'rgba(46, 196, 143, 0.15)' };
      case 'poll':
        return { icon: 'bar-chart', color: colors.lrPrimary, bg: 'rgba(239, 111, 160, 0.15)' };
      case 'query':
        return { icon: 'help-circle', color: '#06B6D4', bg: 'rgba(6, 182, 212, 0.15)' };
      default:
        return { icon: 'notifications', color: colors.textSecondary, bg: 'rgba(148, 163, 184, 0.15)' };
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <GlassCard style={[styles.modalCard, { backgroundColor: colors.cardSolid, borderColor: colors.border }]}>
          {/* Header */}
          <View style={[styles.headerRow, { borderBottomColor: colors.border }]}>
            <View style={styles.headerLeft}>
              <Ionicons name="notifications" size={20} color={colors.primary} style={{ marginRight: 8 }} />
              <Text style={[styles.title, { color: colors.textPrimary }]}>Notifications</Text>
              {unreadCount > 0 && (
                <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.unreadBadgeText}>{unreadCount} new</Text>
                </View>
              )}
            </View>
            <View style={styles.headerRight}>
              {unreadCount > 0 && (
                <TouchableOpacity
                  style={[styles.markAllBtn, { backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.2)' : 'rgba(90, 75, 218, 0.12)' }]}
                  onPress={markAllRead}
                >
                  <Text style={[styles.markAllText, { color: colors.primary }]}>Mark all read</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* List */}
          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 30 }} />
          ) : notifications.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={42} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>All caught up! No notifications.</Text>
            </View>
          ) : (
            <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
              {notifications.map((item) => {
                const typeInfo = getTypeIcon(item.type);
                return (
                  <TouchableOpacity
                    key={item._id}
                    style={[
                      styles.notifItem,
                      { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                      !item.isRead && [
                        styles.unreadItem,
                        {
                          backgroundColor: isDarkMode ? 'rgba(123, 111, 240, 0.15)' : 'rgba(90, 75, 218, 0.08)',
                          borderColor: colors.primary,
                        },
                      ],
                    ]}
                    onPress={() => markSingleRead(item._id, item.type)}
                  >
                    <View style={[styles.typeIconBox, { backgroundColor: typeInfo.bg }]}>
                      <Ionicons name={typeInfo.icon} size={18} color={typeInfo.color} />
                    </View>
                    <View style={styles.notifContent}>
                      <View style={styles.itemHeader}>
                        <Text style={[styles.itemTitle, { color: colors.textPrimary }, !item.isRead && styles.unreadTitle]} numberOfLines={1}>
                          {item.title}
                        </Text>
                        {!item.isRead && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
                      </View>
                      <Text style={[styles.itemMessage, { color: colors.textSecondary }]} numberOfLines={2}>
                        {item.message}
                      </Text>
                      <Text style={[styles.itemTime, { color: colors.textMuted }]}>
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Tap to view
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    maxHeight: '80%',
    padding: 20,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
  },
  unreadBadge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  unreadBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  markAllBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '600',
  },
  closeBtn: {
    padding: 4,
  },
  scrollList: {
    maxHeight: 450,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 10,
  },
  notifItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  unreadItem: {
    borderWidth: 1,
  },
  typeIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notifContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  unreadTitle: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 6,
  },
  itemMessage: {
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  itemTime: {
    fontSize: 10,
    marginTop: 6,
    fontWeight: '500',
  },
});

export default NotificationsModal;
