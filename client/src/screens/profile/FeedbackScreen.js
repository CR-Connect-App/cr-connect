import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { sendFeedback } from '../../services/feedbackService';
import { triggerHaptic } from '../../services/haptics';
import { useAuth } from '../../context/AuthContext';

export const FeedbackScreen = ({ onClose }) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [feedback, setFeedback] = useState('');
  const [category, setCategory] = useState('General');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const CATEGORIES = ['General', 'Bug', 'Feature', 'UI/UX'];

  const handleSubmit = async () => {
    if (!feedback.trim()) {
      triggerHaptic('warning');
      Alert.alert('Empty Feedback', 'Please enter your feedback before submitting.');
      return;
    }

    if (feedback.trim().length < 10) {
      triggerHaptic('warning');
      Alert.alert('Too Short', 'Please provide a bit more detail (at least 10 characters).');
      return;
    }

    triggerHaptic('selection');
    setIsSubmitting(true);

    try {
      await sendFeedback(user, category, feedback);
      triggerHaptic('success');
      Alert.alert('Thank You!', 'Your feedback has been submitted successfully.', [
        { text: 'OK', onPress: () => onClose() }
      ]);
    } catch (error) {
      triggerHaptic('error');
      Alert.alert('Submission Failed', error.message || 'Could not send feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Help us improve CR Connect. Let us know if you found a bug, have a feature request, or just want to share your thoughts.
        </Text>

        <View style={styles.categoryContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                category === cat && { backgroundColor: colors.primary, borderColor: colors.primary }
              ]}
              onPress={() => {
                triggerHaptic('light');
                setCategory(cat);
              }}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.categoryText,
                { color: colors.textSecondary },
                category === cat && { color: '#FFF', fontWeight: 'bold' }
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.inputContainer, { backgroundColor: colors.cardSecondary, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder="Type your feedback here..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={8}
            textAlignVertical="top"
            value={feedback}
            onChangeText={setFeedback}
            editable={!isSubmitting}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: isSubmitting ? colors.border : colors.primary },
            (!feedback.trim() || feedback.trim().length < 10) && { opacity: 0.5 }
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting || !feedback.trim() || feedback.trim().length < 10}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitText}>Submit Feedback</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 0,
    paddingTop: 10,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 13,
  },
  inputContainer: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
  },
  input: {
    fontSize: 15,
    minHeight: 120,
  },
  submitButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  submitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
