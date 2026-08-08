import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import User from '../models/User.js';

dotenv.config();

let firebaseApp = null;
let messaging = null;
let isFCMReady = false;

try {
  let credential = null;

  const defaultPaths = [
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
    path.join(process.cwd(), 'src', 'config', 'cr-connect-8377c-firebase-adminsdk-fbsvc-4baff9540a.json'),
    path.join(process.cwd(), 'config', 'firebase-service-account.json'),
    path.join(process.cwd(), 'src', 'config', 'firebase-admin.json'),
    path.join(process.cwd(), 'firebase-service-account.json'),
  ].filter(Boolean);

  let foundConfigPath = defaultPaths.find((p) => fs.existsSync(p));

  if (!foundConfigPath) {
    const configDirs = [path.join(process.cwd(), 'src', 'config'), path.join(process.cwd(), 'config')];
    for (const dir of configDirs) {
      if (fs.existsSync(dir)) {
        const files = fs.readdirSync(dir);
        const match = files.find((f) => f.endsWith('.json') && (f.includes('firebase') || f.includes('adminsdk') || f.includes('cr-connect')));
        if (match) {
          foundConfigPath = path.join(dir, match);
          break;
        }
      }
    }
  }

  if (foundConfigPath) {
    const serviceAccount = JSON.parse(fs.readFileSync(foundConfigPath, 'utf8'));
    credential = cert(serviceAccount);
    console.log(`🔑 Loaded Firebase credentials from: ${foundConfigPath}`);
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    credential = cert(serviceAccount);
  } else if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PROJECT_ID) {
    credential = cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  }

  if (credential) {
    if (getApps().length === 0) {
      firebaseApp = initializeApp({ credential });
    } else {
      firebaseApp = getApps()[0];
    }
    messaging = getMessaging(firebaseApp);
    isFCMReady = true;
    console.log('🔥 Firebase Cloud Messaging (FCM) Admin SDK initialized successfully!');
  } else {
    console.log('ℹ️ FCM credentials not configured yet. Push notifications will be queued in database and logged.');
  }
} catch (err) {
  console.warn('⚠️ Firebase Admin initialization notice:', err.message);
}

/**
 * Send push notification to multiple device tokens via FCM
 * @param {string[]} tokens - Array of FCM registration tokens
 * @param {object} payload - { title, body, data, type, sound }
 */
export const sendPushToTokens = async (tokens = [], { title, body, data = {}, type = 'general' }) => {
  if (!tokens || tokens.length === 0) {
    return { success: true, count: 0, message: 'No target tokens' };
  }

  const cleanTokens = [...new Set(tokens.filter((t) => typeof t === 'string' && t.trim().length > 10))];
  if (cleanTokens.length === 0) {
    return { success: true, count: 0, message: 'No valid device tokens' };
  }

  if (!isFCMReady || !messaging) {
    console.log(`[FCM SIMULATION] Push dispatched to ${cleanTokens.length} device(s): "${title}" - "${body}"`);
    return { success: true, simulated: true, count: cleanTokens.length };
  }

  try {
    const stringData = {};
    for (const [key, val] of Object.entries(data)) {
      stringData[key] = String(val);
    }
    stringData.type = String(type);

    const message = {
      notification: {
        title,
        body,
      },
      data: stringData,
      tokens: cleanTokens,
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: type === 'emergency' ? 'emergency_channel' : 'default_channel',
          priority: type === 'emergency' ? 'max' : 'high',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    const response = await messaging.sendEachForMulticast(message);
    console.log(`🔥 FCM Push sent: ${response.successCount} succeeded, ${response.failureCount} failed.`);

    // Cleanup stale tokens if Firebase reports them as invalid / unregistered
    if (response.failureCount > 0 && response.responses) {
      const failedTokens = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          const errCode = resp.error?.code || '';
          console.log(`⚠️ Failed token: ${cleanTokens[idx]} - Reason: ${errCode || resp.error?.message}`);
          if (
            errCode.includes('registration-token-not-registered') ||
            errCode.includes('invalid-registration-token') ||
            errCode.includes('invalid-argument')
          ) {
            failedTokens.push(cleanTokens[idx]);
          }
        }
      });

      if (failedTokens.length > 0) {
        try {
          await User.updateMany(
            { fcmTokens: { $in: failedTokens } },
            { $pull: { fcmTokens: { $in: failedTokens } } }
          );
          console.log(`🧹 Cleaned up ${failedTokens.length} stale FCM device token(s) from database`);
        } catch (cleanupErr) {
          console.warn('Could not clean up stale tokens:', cleanupErr.message);
        }
      }
    }

    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
      responses: response.responses,
    };
  } catch (error) {
    console.error('❌ Error sending FCM push notification:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send push notification to a specific topic (e.g., division-wise or girls-only topic)
 */
export const sendPushToTopic = async (topic, { title, body, data = {}, type = 'general' }) => {
  if (!isFCMReady || !messaging) {
    console.log(`[FCM TOPIC SIMULATION] Topic: "${topic}" -> "${title}"`);
    return { success: true, simulated: true };
  }

  try {
    const stringData = {};
    for (const [key, val] of Object.entries(data)) {
      stringData[key] = String(val);
    }
    stringData.type = String(type);

    const message = {
      notification: { title, body },
      data: stringData,
      topic,
    };

    const response = await messaging.send(message);
    console.log(`🔥 FCM Topic Push sent to ${topic}:`, response);
    return { success: true, messageId: response };
  } catch (error) {
    console.error(`❌ Error sending FCM topic push to ${topic}:`, error.message);
    return { success: false, error: error.message };
  }
};

export const isFirebaseConfigured = () => isFCMReady;

export default {
  sendPushToTokens,
  sendPushToTopic,
  isFirebaseConfigured,
};
