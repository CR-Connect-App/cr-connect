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
import { colors } from '../theme/colors';
import GlassCard from './GlassCard';
import { API_BASE_URL } from '../services/api';

export const NotificationsModal = ({ visible, onClose, onNavigate }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${user?.token || ''}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.warn('Could not fetch notifications:', err.message);
      // Fallback demo notifications for offline / immediate view
      setNotifications([
        {
          _id: '1',
          title: '🚨 EMERGENCY: Room 402 Relocation',
          message: 'DSA Lab relocated to CS-Lab 2 due to server maintenance.',
          type: 'emergency',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        {
          _id: '2',
          title: '📝 New Assignment: CN Subnetting',
          message: 'Assignment 2 due on Friday, 11:59 PM.',
          type: 'assignment',
          isRead: false,
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          _id: '3',
          title: '📚 Unit 3 Study Notes Published',
          message: 'CR Rohan uploaded Unit 3 Cloud & Distributed Systems notes.',
          type: 'note',
          isRead: true,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ]);
      setUnreadCount(2);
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
      await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${user?.token || ''}`,
        },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    }
  };

  const markSingleRead = async (id, type) => {
    try {
      await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${user?.token || ''}`,
        },
      });
    } catch (e) {}

    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));

    if (onNavigate) {
      if (type === 'announcement' || type === 'emergency') onNavigate('announcements');
      else if (type === 'note') onNavigate('notes');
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
        return { icon: 'megaphone', color: colors.primary, bg: 'rgba(99, 102, 241, 0.15)' };
      case 'assignment':
        return { icon: 'create', color: colors.warning, bg: 'rgba(245, 158, 11, 0.15)' };
      case 'note':
        return { icon: 'document-text', color: colors.success, bg: 'rgba(16, 185, 129, 0.15)' };
      case 'poll':
        return { icon: 'bar-chart', color: colors.lrPrimary, bg: 'rgba(236, 72, 153, 0.15)' };
      case 'query':
        return { icon: 'chatbubbles', color: '#06B6D4', bg: 'rgba(6, 182, 212, 0.15)' };
      default:
        return { icon: 'notifications', color: colors.textSecondary, bg: 'rgba(148, 163, 184, 0.15)' };
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <GlassCard style={styles.modalCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Ionicons name="notifications" size={20} color={colors.primary} style={{ marginRight: 8 }} />
              <Text style={styles.title}>Notifications</Text>
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{unreadCount} new</Text>
                </View>
              )}
            </View>
            <View style={styles.headerRight}>
              {unreadCount > 0 && (
                <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
                  <Text style={styles.markAllText}>Mark all read</Text>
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
              <Text style={styles.emptyText}>All caught up! No notifications.</Text>
            </View>
          ) : (
            <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
              {notifications.map((item) => {
                const typeInfo = getTypeIcon(item.type);
                return (
                  <TouchableOpacity
                    key={item._id}
                    style={[styles.notifItem, !item.isRead && styles.unreadItem]}
                    onPress={() => markSingleRead(item._id, item.type)}
                  >
                    <View style={[styles.typeIconBox, { backgroundColor: typeInfo.bg }]}>
                      <Ionicons name={typeInfo.icon} size={18} color={typeInfo.color} />
                    </View>
                    <View style={styles.notifContent}>
                      <View style={styles.itemHeader}>
                        <Text style={[styles.itemTitle, !item.isRead && styles.unreadTitle]} numberOfLines={1}>
                          {item.title}
                        </Text>
                        {!item.isRead && <View style={styles.unreadDot} />}
                      </View>
                      <Text style={styles.itemMessage} numberOfLines={2}>
                        {item.message}
                      </Text>
                      <Text style={styles.itemTime}>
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#0B0F19',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    maxHeight: '80%',
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  unreadBadge: {
    backgroundColor: colors.primary,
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
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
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
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 10,
  },
  notifItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  unreadItem: {
    backgroundColor: 'rgba(99, 102, 241, 0.06)',
    borderColor: 'rgba(99, 102, 241, 0.2)',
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
    color: colors.textPrimary,
    flex: 1,
  },
  unreadTitle: {
    fontWeight: '700',
    color: '#FFF',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginLeft: 6,
  },
  itemMessage: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
    lineHeight: 17,
  },
  itemTime: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 6,
    fontWeight: '500',
  },
});

export default NotificationsModal;
