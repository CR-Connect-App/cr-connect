import Complaint from '../models/Complaint.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

export const getComplaints = async (req, res) => {
  try {
    const { status, category } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }

    if (req.role === 'student') {
      // Students only see their own submitted complaints
      filter.submittedBy = req.user._id;
    } else if (req.role === 'cr') {
      // CR sees complaints targeting ANY or CR
      filter.targetRep = { $in: ['any', 'cr'] };
    } else if (req.role === 'lr') {
      // LR sees complaints targeting ANY or LR (including confidential suggestions)
      filter.targetRep = { $in: ['any', 'lr'] };
    }

    if (status) filter.status = status;
    if (category) filter.category = category;

    const complaints = await Complaint.find(filter)
      .populate('submittedBy', 'name rollNo gender')
      .populate('resolvedBy', 'name rollNo role')
      .sort({ createdAt: -1 });

    // Mask student identity if anonymous for representatives
    const sanitized = complaints.map((c) => {
      const obj = c.toObject();
      if (obj.isAnonymous && req.role !== 'superadmin' && req.user._id.toString() !== obj.submittedBy?._id?.toString()) {
        obj.submittedBy = { name: 'Anonymous Student', rollNo: '******' };
      }
      return obj;
    });

    res.json({ success: true, count: sanitized.length, complaints: sanitized });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createComplaint = async (req, res) => {
  try {
    const { title, description, category, isAnonymous, targetRep } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'academic',
      isAnonymous: isAnonymous === true || isAnonymous === 'true',
      targetRep: targetRep || 'any',
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      submittedBy: req.user._id,
      status: 'open',
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted confidentially to representatives.',
      complaint,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const resolveComplaint = async (req, res) => {
  try {
    const { status, resolutionNote } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.status = status || 'resolved';
    complaint.resolutionNote = resolutionNote || complaint.resolutionNote;
    await complaint.save();

    dispatchAutomatedNotification({
      targetUserIds: [complaint.submittedBy],
      title: `🛡️ Complaint Status Update: ${complaint.status.toUpperCase()}`,
      message: `Your confidential grievance "${complaint.title}" is now marked as ${complaint.status}.`,
      type: 'complaint',
      relatedId: complaint._id,
      dataPayload: { complaintId: String(complaint._id), status: complaint.status },
    }).catch((e) => console.error('Auto notify complaint error:', e.message));

    res.json({ success: true, message: `Complaint marked as ${complaint.status}`, complaint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
