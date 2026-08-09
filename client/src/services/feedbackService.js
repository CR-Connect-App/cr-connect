import emailjs from '@emailjs/browser';
import { APP_CONFIG } from '../config/appConfig';

const EMAILJS_SERVICE_ID = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY;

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

  // The template_nvxsnnz expects generic variable names based on typical setups.
  // We will pass the user details into standard fields.
  const templateParams = {
    name: user.name || "Unknown Name",
    roll_no: user.rollNo || user.username || "Unknown Roll/ID",
    role: user.role || "Unknown Role",
    division: user.divisionId?.name || user.divisionId || "No Division",
    app_version: APP_CONFIG.version,
    category: category || 'General',
    message: feedbackMessage,
    submitted_at: new Date().toLocaleString(),
  };

  try {
    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams,
      EMAILJS_PUBLIC_KEY
    );
    console.log('SUCCESS! Feedback sent.', response.status, response.text);
    return true;
  } catch (error) {
    console.error('FAILED to send feedback.', error);
    const errorMsg = error?.text || error?.message || 'Unknown EmailJS error';
    throw new Error(`Failed to send feedback: ${errorMsg}`);
  }
};
