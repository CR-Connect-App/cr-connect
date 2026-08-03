import fs from 'fs';
import Assignment from '../models/Assignment.js';
import { uploadFileToStorage } from '../services/supabaseStorage.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

export const getAssignments = async (req, res) => {
  try {
    const { subjectId, status } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }
    if (subjectId) filter.subjectId = subjectId;

    const assignments = await Assignment.find(filter)
      .populate('subjectId', 'name code')
      .populate('createdBy', 'name rollNo role')
      .populate('submissions.studentId', 'name rollNo')
      .sort({ dueDate: 1 });

    // Format with student submission status
    const studentId = req.user._id.toString();
    const formatted = assignments.map((a) => {
      const mySubmission = a.submissions.find((s) => s.studentId?._id?.toString() === studentId || s.studentId?.toString() === studentId);
      const isOverdue = new Date() > new Date(a.dueDate) && !mySubmission;

      return {
        ...a.toObject(),
        mySubmission: mySubmission || null,
        status: mySubmission ? mySubmission.status : isOverdue ? 'overdue' : 'pending',
      };
    });

    res.json({ success: true, count: formatted.length, assignments: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createAssignment = async (req, res) => {
  try {
    const { title, description, subjectId, dueDate } = req.body;
    if (!title || !subjectId || !dueDate) {
      return res.status(400).json({ success: false, message: 'Title, Subject, and Due Date are required' });
    }

    let attachments = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        let fileUrl = `/uploads/${file.filename}`;
        try {
          const fileBuffer = fs.readFileSync(file.path);
          const uploadRes = await uploadFileToStorage(
            fileBuffer,
            file.originalname,
            file.mimetype,
            'assignments'
          );
          if (uploadRes && uploadRes.publicUrl) {
            fileUrl = uploadRes.publicUrl;
          }
        } catch (uploadErr) {
          console.warn('Fallback to local file for assignment attachment:', uploadErr.message);
        }

        attachments.push({
          fileName: file.originalname,
          fileUrl,
          fileSize: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        });
      }
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description || '',
      subjectId,
      dueDate: new Date(dueDate),
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      createdBy: req.user._id,
      attachments,
    });

    const populated = await Assignment.findById(assignment._id)
      .populate('subjectId', 'name code')
      .populate('createdBy', 'name rollNo role');

    dispatchAutomatedNotification({
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      excludeUserId: req.user._id,
      title: `📝 New Assignment: ${title.trim()}`,
      message: `Due on ${new Date(dueDate).toLocaleDateString()} for ${populated?.subjectId?.name || 'Subject'}.`,
      type: 'assignment',
      relatedId: assignment._id,
      dataPayload: { assignmentId: String(assignment._id), dueDate: String(dueDate) },
    }).catch((e) => console.error('Auto notify assignment error:', e.message));

    res.status(201).json({ success: true, assignment: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const submitAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

    let fileUrl = '';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      try {
        const fileBuffer = fs.readFileSync(req.file.path);
        const uploadRes = await uploadFileToStorage(
          fileBuffer,
          req.file.originalname,
          req.file.mimetype,
          'submissions'
        );
        if (uploadRes && uploadRes.publicUrl) {
          fileUrl = uploadRes.publicUrl;
        }
      } catch (uploadErr) {
        console.warn('Fallback to local file for submission:', uploadErr.message);
      }
    }

    // Check if already submitted
    const existingIndex = assignment.submissions.findIndex(
      (s) => s.studentId.toString() === req.user._id.toString()
    );

    const isLate = new Date() > new Date(assignment.dueDate);

    if (existingIndex > -1) {
      assignment.submissions[existingIndex].fileUrl = fileUrl || assignment.submissions[existingIndex].fileUrl;
      assignment.submissions[existingIndex].submittedAt = new Date();
      assignment.submissions[existingIndex].status = isLate ? 'late' : 'submitted';
    } else {
      assignment.submissions.push({
        studentId: req.user._id,
        fileUrl,
        submittedAt: new Date(),
        status: isLate ? 'late' : 'submitted',
      });
    }

    await assignment.save();
    res.json({ success: true, message: 'Assignment submitted successfully!', assignment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
