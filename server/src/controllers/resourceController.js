import Resource from '../models/Resource.js';
import Bookmark from '../models/Bookmark.js';

export const getResources = async (req, res) => {
  try {
    const { category, subjectId, semester, search, year } = req.query;
    const branchId = req.user.branchId?._id || req.user.branchId;

    let filter = {};
    if (branchId && req.role !== 'superadmin') {
      filter.branchId = branchId;
    }
    if (category) filter.category = category;
    if (subjectId) filter.subjectId = subjectId;
    if (semester) filter.semester = Number(semester);
    if (year) filter.year = year;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const resources = await Resource.find(filter)
      .populate('subjectId', 'name code')
      .populate('uploadedBy', 'name rollNo role avatar')
      .sort({ createdAt: -1 });

    const userBookmarks = await Bookmark.find({ userId: req.user._id, itemType: 'resource' });
    const bookmarkedSet = new Set(userBookmarks.map((b) => b.itemId.toString()));

    const formatted = resources.map((r) => ({
      ...r.toObject(),
      isBookmarked: bookmarkedSet.has(r._id.toString()),
    }));

    res.json({ success: true, count: formatted.length, resources: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createResource = async (req, res) => {
  try {
    const { title, description, category, subjectId, semester, linkUrl, year } = req.body;
    if (!title || !category) {
      return res.status(400).json({ success: false, message: 'Title and category are required' });
    }

    let fileUrl = '';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    const resource = await Resource.create({
      title: title.trim(),
      description: description || '',
      category,
      subjectId: subjectId || null,
      semester: Number(semester || req.user.semester || 1),
      branchId: req.user.branchId?._id || req.user.branchId,
      divisionId: req.user.divisionId?._id || req.user.divisionId || null,
      fileUrl,
      linkUrl: linkUrl || '',
      year: year || '',
      uploadedBy: req.user._id,
    });

    const populated = await Resource.findById(resource._id)
      .populate('subjectId', 'name code')
      .populate('uploadedBy', 'name rollNo role');

    res.status(201).json({ success: true, resource: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, message: 'Resource deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
