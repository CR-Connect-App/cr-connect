import fs from 'fs';
import path from 'path';
import Note from '../models/Note.js';
import Subject from '../models/Subject.js';
import Bookmark from '../models/Bookmark.js';
import { uploadFileToStorage, deleteFileFromStorage } from '../services/supabaseStorage.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

// Get Subjects for division/branch & semester
export const getSubjects = async (req, res) => {
  try {
    const branchId = req.query.branchId || req.user?.branchId?._id || req.user?.branchId;
    const semester = req.query.semester || req.user?.semester;

    const filter = {};
    if (branchId) filter.branchId = branchId;
    if (semester) filter.semester = Number(semester);

    const subjects = await Subject.find(filter).sort({ name: 1 });
    res.json({ success: true, subjects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createSubject = async (req, res) => {
  try {
    const { name, code, branchId, semester, totalUnits, facultyName } = req.body;
    const subject = await Subject.create({
      name,
      code: code.toUpperCase(),
      branchId,
      semester,
      totalUnits: totalUnits || 5,
      facultyName: facultyName || '',
    });
    res.status(201).json({ success: true, subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get Notes Hierarchically (with search, filter, bookmarks)
export const getNotes = async (req, res) => {
  try {
    const { semester, subjectId, unit, search, status, bookmarkedOnly } = req.query;
    const divisionId = req.user?.divisionId?._id || req.user?.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }
    if (semester) filter.semester = Number(semester);
    if (subjectId) filter.subjectId = subjectId;
    if (unit) filter.unit = Number(unit);

    // Regular students only see approved notes + their own pending notes
    if (req.role === 'student') {
      filter.$or = [{ status: 'approved' }, { uploadedBy: req.user._id }];
    } else if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (bookmarkedOnly === 'true') {
      const bookmarks = await Bookmark.find({ userId: req.user._id, itemType: 'note' });
      const noteIds = bookmarks.map((b) => b.itemId);
      filter._id = { $in: noteIds };
    }

    const notes = await Note.find(filter)
      .populate('subjectId', 'name code')
      .populate('uploadedBy', 'name rollNo role avatar')
      .sort({ unit: 1, createdAt: -1 });

    // Attach bookmark status
    const userBookmarks = await Bookmark.find({ userId: req.user._id, itemType: 'note' });
    const bookmarkedSet = new Set(userBookmarks.map((b) => b.itemId.toString()));

    const notesWithBookmark = notes.map((note) => ({
      ...note.toObject(),
      isBookmarked: bookmarkedSet.has(note._id.toString()),
    }));

    res.json({ success: true, count: notes.length, notes: notesWithBookmark });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Upload Note (CR/LR/Admin only)
export const uploadNote = async (req, res) => {
  try {
    // Enforce: only CR, LR, or SuperAdmin can upload
    const isRep = req.role === 'cr' || req.role === 'lr' || req.role === 'superadmin';
    if (!isRep) {
      return res.status(403).json({ success: false, message: 'Only CR, LR, or Admin can upload notes' });
    }

    const { title, description, semester, subjectId, unit, fileType, externalLink, tags } = req.body;
    let fileUrl = externalLink || '';
    let storageKey = '';

    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      try {
        const fileBuffer = fs.readFileSync(req.file.path);
        const uploadResult = await uploadFileToStorage(
          fileBuffer,
          req.file.originalname,
          req.file.mimetype,
          'notes'
        );
        if (uploadResult && uploadResult.publicUrl) {
          fileUrl = uploadResult.publicUrl;
          storageKey = uploadResult.filePath;
        }
      } catch (uploadErr) {
        console.warn('Fallback to local file due to Supabase upload error:', uploadErr.message);
      }
    }

    if (!fileUrl && !externalLink) {
      return res.status(400).json({ success: false, message: 'File or link is required' });
    }

    const parsedTags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()).filter(Boolean) : (tags || []);

    let normalizedFileType = (fileType || '').toLowerCase().trim();
    if (!normalizedFileType && req.file) {
      const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
      normalizedFileType = ext || (req.file.mimetype ? req.file.mimetype.split('/')[1] : 'pdf');
    }
    if (!normalizedFileType) {
      normalizedFileType = externalLink ? 'link' : 'pdf';
    }

    const note = await Note.create({
      title: title.trim(),
      description: description || '',
      semester: Number(semester || req.user.semester),
      subjectId,
      unit: Number(unit),
      fileType: normalizedFileType,
      fileUrl,
      fileSize: req.file ? `${(req.file.size / (1024 * 1024)).toFixed(2)} MB` : '',
      externalLink: externalLink || '',
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      uploadedBy: req.user._id,
      uploaderRole: req.role,
      status: 'approved',
      tags: parsedTags,
    });

    const populated = await Note.findById(note._id)
      .populate('subjectId', 'name code')
      .populate('uploadedBy', 'name rollNo role');

    dispatchAutomatedNotification({
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      excludeUserId: req.user._id,
      title: `📚 New Note: ${title.trim()}`,
      message: `Unit ${unit} notes published for ${populated?.subjectId?.name || 'Subject'}.`,
      type: 'note',
      relatedId: note._id,
      dataPayload: { noteId: String(note._id), unit: String(unit) },
    }).catch((e) => console.error('Auto notify note error:', e.message));

    res.status(201).json({
      success: true,
      message: 'Note published successfully!',
      note: populated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Approve / Reject Note (CR/LR only)
export const reviewNote = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    const note = await Note.findByIdAndUpdate(req.params.id, { status }, { new: true })
      .populate('subjectId', 'name code');
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    if (status === 'approved') {
      dispatchAutomatedNotification({
        divisionId: note.divisionId,
        title: `📚 Note Verified: ${note.title}`,
        message: `Unit ${note.unit} notes verified by CR/LR for ${note.subjectId?.name || 'Subject'}.`,
        type: 'note',
        relatedId: note._id,
        dataPayload: { noteId: String(note._id) },
      }).catch((e) => console.error('Auto notify note review error:', e.message));
    }

    res.json({ success: true, message: `Note ${status}`, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Increment Download
export const trackDownload = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { $inc: { downloadsCount: 1 } }, { new: true });
    res.json({ success: true, downloadsCount: note?.downloadsCount || 0 });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Toggle Bookmark
export const toggleBookmark = async (req, res) => {
  try {
    const { itemId, itemType = 'note' } = req.body;
    const existing = await Bookmark.findOne({ userId: req.user._id, itemId, itemType });

    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id);
      return res.json({ success: true, isBookmarked: false, message: 'Bookmark removed' });
    } else {
      await Bookmark.create({ userId: req.user._id, itemId, itemType });
      return res.json({ success: true, isBookmarked: true, message: 'Bookmark added' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update Note (CR/LR/Admin only)
export const updateNote = async (req, res) => {
  try {
    const { title, description, unit, subjectId, tags } = req.body;
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    if (title) note.title = title.trim();
    if (description !== undefined) note.description = description;
    if (unit) note.unit = Number(unit);
    if (subjectId) note.subjectId = subjectId;
    if (tags) {
      note.tags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()).filter(Boolean) : tags;
    }

    await note.save();
    const populated = await Note.findById(note._id)
      .populate('subjectId', 'name code')
      .populate('uploadedBy', 'name rollNo role');

    res.json({ success: true, message: 'Note updated', note: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete Note (CR/LR/Admin only)
export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    // Attempt to delete from Supabase storage
    if (note.fileUrl && note.fileUrl.includes('supabase')) {
      try {
        const urlParts = note.fileUrl.split('/storage/v1/object/public/');
        if (urlParts[1]) {
          const parts = urlParts[1].split('/');
          const bucket = parts[0];
          const filePath = parts.slice(1).join('/');
          await deleteFileFromStorage(filePath, bucket);
        }
      } catch (delErr) {
        console.warn('Could not delete file from Supabase:', delErr.message);
      }
    }

    await Note.findByIdAndDelete(note._id);
    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Toggle Pin Note (CR/LR/Admin only)
export const togglePinNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    note.isPinned = !note.isPinned;
    await note.save();

    res.json({ success: true, isPinned: note.isPinned, message: note.isPinned ? 'Note pinned' : 'Note unpinned' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
