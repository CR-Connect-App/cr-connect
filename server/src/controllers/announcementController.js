import Announcement from '../models/Announcement.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

// Get Announcements (Role & Gender filtered)
export const getAnnouncements = async (req, res) => {
  try {
    const { category, isPinned, search } = req.query;
    const divisionId = req.user?.divisionId?._id || req.user?.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }

    // If male student, exclude girls-only announcements
    if (req.user && req.user.gender === 'male' && req.role === 'student') {
      filter.isGirlsOnly = false;
    }

    if (category) filter.category = category;
    if (isPinned !== undefined) filter.isPinned = isPinned === 'true';

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const announcements = await Announcement.find(filter)
      .populate('createdBy', 'name rollNo role avatar gender')
      .sort({ isPinned: -1, isEmergency: -1, createdAt: -1 });

    res.json({ success: true, count: announcements.length, announcements });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create Announcement (CR / LR only)
export const createAnnouncement = async (req, res) => {
  try {
    const { title, content, category, isPinned, isGirlsOnly, isEmergency } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const isLR = req.role === 'lr';
    const isGirlsOnlyFlag = isLR && (isGirlsOnly === true || isGirlsOnly === 'true');

    let attachments = [];
    if (req.files && req.files.length > 0) {
      attachments = req.files.map((file) => ({
        fileName: file.originalname,
        fileUrl: `/uploads/${file.filename}`,
        fileType: file.mimetype,
      }));
    }

    const targetDivisionId = req.body.divisionId || req.user.divisionId?._id || req.user.divisionId || null;
    const creatorModel = req.role === 'superadmin' ? 'Admin' : 'User';

    const announcement = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      category: category || 'general',
      isPinned: isPinned === true || isPinned === 'true',
      isGirlsOnly: isGirlsOnlyFlag,
      isEmergency: isEmergency === true || isEmergency === 'true',
      divisionId: targetDivisionId,
      createdBy: req.user._id,
      creatorModel,
      attachments,
    });

    let populated = await Announcement.findById(announcement._id);
    if (creatorModel === 'User') {
      populated = await populated.populate('createdBy', 'name rollNo role avatar');
    }

    // Automatically dispatch push & stored notifications to division students
    if (targetDivisionId) {
      dispatchAutomatedNotification({
        divisionId: targetDivisionId,
        gender: isGirlsOnlyFlag ? 'female' : null,
        excludeUserId: req.user._id,
        title: isEmergency ? `🚨 EMERGENCY: ${title}` : `📢 ${title}`,
        message: content.length > 120 ? `${content.substring(0, 117)}...` : content,
        type: isEmergency ? 'emergency' : 'announcement',
        relatedId: announcement._id,
        dataPayload: { announcementId: String(announcement._id), isEmergency: String(isEmergency) },
      }).catch((e) => console.error('Auto notify error:', e.message));
    }

    res.status(201).json({ success: true, announcement: populated || announcement });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Toggle Pin
export const togglePinAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });

    announcement.isPinned = !announcement.isPinned;
    await announcement.save();

    res.json({ success: true, isPinned: announcement.isPinned, announcement });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete Announcement
export const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });

    // Authorization: Only creator or superadmin can delete
    if (
      req.role !== 'superadmin' &&
      announcement.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this announcement' });
    }

    await announcement.deleteOne();
    res.json({ success: true, message: 'Announcement removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
