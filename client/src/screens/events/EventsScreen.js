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

export const EventsScreen = () => {
  const { isCRorLR } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Create Event Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    category: 'hackathon',
    venue: '',
    startDate: '',
    registrationLink: '',
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/events');
      if (res.data.success) setEvents(res.data.events);
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (eventId, currentStatus) => {
    const newStatus = currentStatus === 'going' ? 'not_going' : 'going';
    try {
      const res = await api.post(`/events/${eventId}/rsvp`, { status: newStatus });
      if (res.data.success) fetchEvents();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to update RSVP');
    }
  };

  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.startDate || !newEvent.venue) {
      alert('Title, Venue, and Date (YYYY-MM-DD) are required');
      return;
    }
    try {
      const res = await api.post('/events', newEvent);
      if (res.data.success) {
        setShowCreateModal(false);
        setNewEvent({
          title: '',
          description: '',
          category: 'hackathon',
          venue: '',
          startDate: '',
          registrationLink: '',
        });
        fetchEvents();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to create event');
    }
  };

  const categories = [
    { key: 'all', label: 'All' },
    { key: 'hackathon', label: '🚀 Hackathons' },
    { key: 'workshop', label: '💡 Workshops' },
    { key: 'seminar', label: '🎤 Seminars' },
    { key: 'sports', label: '⚽ Sports' },
    { key: 'cultural', label: '🎭 Cultural' },
  ];

  const filtered = events.filter((e) => selectedCategory === 'all' || e.category === selectedCategory);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c.key}
              style={[styles.catPill, selectedCategory === c.key && styles.catPillActive]}
              onPress={() => setSelectedCategory(c.key)}
            >
              <Text style={[styles.catPillText, selectedCategory === c.key && styles.catPillTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {isCRorLR && (
          <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreateModal(true)}>
            <Ionicons name="calendar-outline" size={18} color="#FFF" />
            <Text style={styles.createBtnText}>New Event</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.crSecondary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {filtered.map((item) => {
            const isGoing = item.userRSVP === 'going';

            return (
              <GlassCard key={item._id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.catTag}>
                    <Text style={styles.catTagText}>{item.category.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.dateBadge}>
                    📅 {new Date(item.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </Text>
                </View>

                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>

                <View style={styles.venueRow}>
                  <Ionicons name="location" size={15} color={colors.crSecondary} />
                  <Text style={styles.venueText}>{item.venue || 'Auditorium'}</Text>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.attendeesBox}>
                    <Ionicons name="people" size={15} color="#34D399" />
                    <Text style={styles.attendeesText}>{item.attendees?.length || 0} Attending</Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {item.registrationLink ? (
                      <TouchableOpacity
                        style={styles.regLinkBtn}
                        onPress={() => alert(`Opening registration link: ${item.registrationLink}`)}
                      >
                        <Text style={styles.regLinkText}>Register</Text>
                        <Ionicons name="open-outline" size={13} color={colors.crSecondary} />
                      </TouchableOpacity>
                    ) : null}

                    <TouchableOpacity
                      style={[styles.rsvpBtn, isGoing && styles.rsvpBtnActive]}
                      onPress={() => handleRSVP(item._id, item.userRSVP)}
                    >
                      <Ionicons
                        name={isGoing ? 'checkmark-circle' : 'add-circle-outline'}
                        size={15}
                        color="#FFF"
                        style={{ marginRight: 4 }}
                      />
                      <Text style={styles.rsvpBtnText}>{isGoing ? 'RSVP Confirmed' : 'RSVP'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </GlassCard>
            );
          })}
        </ScrollView>
      )}

      {/* CREATE EVENT MODAL */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Host / Publish College Event</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Event Title (e.g. CodeForge Hackathon 2026)"
              placeholderTextColor={colors.textMuted}
              value={newEvent.title}
              onChangeText={(t) => setNewEvent({ ...newEvent, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Description & Event Details..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newEvent.description}
              onChangeText={(t) => setNewEvent({ ...newEvent, description: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Venue (e.g. Main Auditorium / Lab 304)"
              placeholderTextColor={colors.textMuted}
              value={newEvent.venue}
              onChangeText={(t) => setNewEvent({ ...newEvent, venue: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Start Date (YYYY-MM-DD e.g. 2026-03-30)"
              placeholderTextColor={colors.textMuted}
              value={newEvent.startDate}
              onChangeText={(t) => setNewEvent({ ...newEvent, startDate: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Registration Link / Google Form (Optional)"
              placeholderTextColor={colors.textMuted}
              value={newEvent.registrationLink}
              onChangeText={(t) => setNewEvent({ ...newEvent, registrationLink: t })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateEvent}>
                <Text style={styles.saveBtnText}>Publish Event</Text>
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
    padding: 16,
    paddingBottom: 8,
  },
  categoriesScroll: {
    gap: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  catPill: {
    backgroundColor: colors.cardSolid,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catPillActive: {
    backgroundColor: colors.crPrimary,
    borderColor: colors.crSecondary,
  },
  catPillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  catPillTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.crPrimary,
    paddingVertical: 10,
    borderRadius: 10,
  },
  createBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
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
  catTag: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  catTagText: {
    color: '#A78BFA',
    fontSize: 10,
    fontWeight: '800',
  },
  dateBadge: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 4,
  },
  venueText: {
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  attendeesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  attendeesText: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '700',
  },
  regLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  regLinkText: {
    color: colors.crSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  rsvpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.crPrimary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rsvpBtnActive: {
    backgroundColor: colors.success,
  },
  rsvpBtnText: {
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

export default EventsScreen;
