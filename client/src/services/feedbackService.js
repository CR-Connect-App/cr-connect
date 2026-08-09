import { APP_CONFIG } from '../config/appConfig';
import api from './api';

/**
 * Sends user feedback to the developer via EmailJS.
 * 
 * @param {Object} user - The currently authenticated user object.
 * @param {string} category - The category of feedback (e.g. Bug, Feature)
 * @param {string} feedbackMessage - The feedback message submitted by the user.
 * @returns {Promise<boolean>} - True if successful, false otherwise.
 */
export const sendFeedback = async (user, category, feedbackMessage) => {
  if (!user || !feedbackMessage) {
    throw new Error("User data and feedback message are required");
  }

  try {
    const response = await api.post('/feedback', {
      category: category || 'General',
      message: feedbackMessage,
    }, {
      headers: {
        'x-app-version': APP_CONFIG.version,
      }
    });

    if (response.data && response.data.success) {
      console.log('SUCCESS! Feedback sent via backend.');
      return true;
    } else {
      throw new Error('Backend returned failure status');
    }
  } catch (error) {
    console.error('FAILED to send feedback.', error);
    const errorMsg = error?.response?.data?.message || error?.message || 'Unknown network error';
    throw new Error(`Failed to send feedback: ${errorMsg}`);
  }
};
