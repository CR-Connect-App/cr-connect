import LostFound from '../models/LostFound.js';

export const getLostFoundItems = async (req, res) => {
  try {
    const { type, category, status } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (status) filter.status = status;

    const items = await LostFound.find(filter)
      .populate('reportedBy', 'name rollNo role avatar')
      .populate('claimedBy', 'name rollNo')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createLostFoundItem = async (req, res) => {
  try {
    const { title, description, type, category, location, contactInfo } = req.body;
    if (!title || !type || !location || !contactInfo) {
      return res.status(400).json({ success: false, message: 'Title, Type, Location, and Contact info are required' });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const item = await LostFound.create({
      title: title.trim(),
      description: description || '',
      type, // 'lost' or 'found'
      category: category || 'other',
      location: location.trim(),
      contactInfo: contactInfo.trim(),
      imageUrl,
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      reportedBy: req.user._id,
      status: 'open',
    });

    const populated = await LostFound.findById(item._id).populate('reportedBy', 'name rollNo role avatar');
    res.status(201).json({ success: true, item: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const claimOrResolveItem = async (req, res) => {
  try {
    const { status } = req.body; // 'claimed' or 'resolved'
    const item = await LostFound.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    item.status = status || 'claimed';
    item.claimedBy = req.user._id;
    await item.save();

    res.json({ success: true, message: `Item marked as ${item.status}`, item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
