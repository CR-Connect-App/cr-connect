import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { sendPushToTokens } from './fcmService.js';
import { getIO } from '../socket.js';

/**
 * Automatically dispatches system notifications and Firebase Push Notifications
 * without requiring any manual user action.
 *
 * @param {Object} options
 * @param {string} [options.divisionId] - Target division
 * @param {string} [options.gender] - 'female' for girls-only announcements/polls
 * @param {string} [options.excludeUserId] - User ID of the creator/actor to exclude
 * @param {string[]} [options.targetUserIds] - Specific user IDs to notify
 * @param {string} options.title - Notification title
 * @param {string} options.message - Notification message content
 * @param {string} options.type - 'emergency' | 'announcement' | 'note' | 'assignment' | 'poll' | 'event' | 'query' | 'complaint'
 * @param {string} [options.relatedId] - Referenced MongoDB object ID
 * @param {Object} [options.dataPayload] - Extra key-value pairs for push routing
 */
export const dispatchAutomatedNotification = async ({
  divisionId,
  gender,
  excludeUserId,
  targetUserIds,
  title,
  message,
  type = 'announcement',
  relatedId = null,
  dataPayload = {},
}) => {
  try {
    let query = { isActive: true };

    if (targetUserIds && Array.isArray(targetUserIds) && targetUserIds.length > 0) {
      query._id = { $in: targetUserIds };
    } else if (divisionId) {
      query.divisionId = divisionId;
      if (gender) {
        query.gender = gender.toLowerCase();
      }
    }

    if (excludeUserId) {
      if (query._id && query._id.$in) {
        query._id.$in = query._id.$in.filter((id) => String(id) !== String(excludeUserId));
      } else {
        query._id = { $ne: excludeUserId };
      }
    }

    // 1. Fetch targeted recipient users
    const recipients = await User.find(query).select('_id name fcmTokens');
    if (!recipients || recipients.length === 0) {
      return { success: true, count: 0 };
    }

    // 2. Prepare notifications for MongoDB (stored with timestamp for sorted display)
    const now = new Date();
    const notificationDocs = recipients.map((user) => ({
      userId: user._id,
      title,
      message,
      type,
      relatedId: relatedId || null,
      isRead: false,
      createdAt: now,
      updatedAt: now,
    }));

    // Bulk insert into database
    await Notification.insertMany(notificationDocs);

    // 3. Collect all FCM device tokens for mobile push notifications
    const allTokens = [];
    recipients.forEach((user) => {
      if (user.fcmTokens && Array.isArray(user.fcmTokens)) {
        user.fcmTokens.forEach((token) => {
          if (token && typeof token === 'string' && token.trim().length > 10) {
            allTokens.push(token.trim());
          }
        });
      }
    });

    // 4. Send Firebase Push Notifications automatically
    if (allTokens.length > 0) {
      await sendPushToTokens(allTokens, {
        title,
        body: message,
        type,
        data: {
          ...dataPayload,
          type,
          relatedId: relatedId ? String(relatedId) : '',
        },
      });
    }

    // 5. Emit real-time Socket.IO event if available
    try {
      const io = getIO();
      if (io) {
        recipients.forEach((user) => {
          io.to(`user:${user._id}`).emit('notification:new', {
            title,
            message,
            type,
            relatedId,
            createdAt: now,
          });
        });
        if (divisionId) {
          io.to(`division:${divisionId}`).emit('notification:broadcast', {
            title,
            message,
            type,
            relatedId,
            createdAt: now,
          });
        }
      }
    } catch (socketErr) {
      // Non-critical socket notification fallback
    }

    console.log(`🔔 [AUTO-NOTIFY] Dispatched ${type} alert to ${recipients.length} user(s): "${title}"`);
    return { success: true, count: recipients.length };
  } catch (err) {
    console.error('❌ Error dispatching automated notification:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Dispatch an announcement or alert to all students in a division (matching branch/division)
 */
export const sendAnnouncementToDivision = async (branch, division, title, body) => {
  try {
    const query = { isActive: true };
    if (branch) query.branchId = branch;
    if (division) query.divisionId = division;

    const students = await User.find(query).select('fcmTokens name');
    const tokens = students.flatMap((student) => student.fcmTokens || []);

    if (tokens.length === 0) {
      console.log('No active device tokens found for this division.');
      return { success: true, count: 0 };
    }

    return await sendPushToTokens(tokens, {
      title,
      body,
      type: 'announcement',
      data: { branch: String(branch || ''), division: String(division || '') },
    });
  } catch (error) {
    console.error('Error sending announcement to division:', error);
    return { success: false, error: error.message };
  }
};

export default {
  dispatchAutomatedNotification,
  sendAnnouncementToDivision,
};
