import Notification from '../models/Notification.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    res.json({ success: true, count: notifications.length, unreadCount, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const registerFCMToken = async (req, res) => {
  try {
    const { fcmToken } = req.body;
    if (!fcmToken || typeof fcmToken !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid or missing FCM token' });
    }

    await req.user.updateOne({
      $addToSet: { fcmTokens: fcmToken.trim() },
    });

    res.json({ success: true, message: 'FCM device push token registered successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteFCMToken = async (req, res) => {
  try {
    const { fcmToken } = req.body;
    if (fcmToken) {
      await req.user.updateOne({
        $pull: { fcmTokens: fcmToken.trim() },
      });
    }
    res.json({ success: true, message: 'FCM token removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

