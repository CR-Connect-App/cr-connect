import Query from '../models/Query.js';
import Discussion from '../models/Discussion.js';
import Division from '../models/Division.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

// ---------------- PRIVATE 1-ON-1 QUERIES (CR & LR) ----------------

// Get Private Queries
export const getPrivateQueries = async (req, res) => {
  try {
    const { targetRole, status } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }

    if (req.role === 'student') {
      // Students only see queries they initiated
      filter.studentId = req.user._id;
    } else if (req.role === 'cr') {
      // CR sees all queries directed to CR
      filter.targetRole = 'cr';
    } else if (req.role === 'lr') {
      // LR sees all queries directed to LR
      filter.targetRole = 'lr';
    }

    if (targetRole) filter.targetRole = targetRole;
    if (status) filter.status = status;

    const queries = await Query.find(filter)
      .populate('studentId', 'name rollNo gender avatar')
      .populate('assignedRepId', 'name rollNo role avatar')
      .populate('messages.senderId', 'name rollNo role avatar')
      .sort({ lastActivity: -1 });

    // Mask student identity if query is anonymous and viewer is not the student author / superadmin
    const sanitized = queries.map((q) => {
      const obj = q.toObject();
      if (
        obj.isAnonymous &&
        req.role !== 'superadmin' &&
        req.user._id.toString() !== obj.studentId?._id?.toString()
      ) {
        obj.studentId = { name: 'Anonymous Student', rollNo: '******', avatar: null };
        if (Array.isArray(obj.messages)) {
          obj.messages = obj.messages.map((m) => {
            if (m.senderRole === 'student') {
              m.senderId = { name: 'Anonymous Student', rollNo: '******', avatar: null };
            }
            return m;
          });
        }
      }
      return obj;
    });

    res.json({ success: true, count: sanitized.length, queries: sanitized });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create a new Private Query (Student -> CR or Student -> LR)
export const createPrivateQuery = async (req, res) => {
  try {
    const { subject, message, targetRole, isAnonymous } = req.body; // targetRole: 'cr' or 'lr'
    if (!subject || !message || !targetRole) {
      return res.status(400).json({ success: false, message: 'Subject, initial message, and target role are required' });
    }

    // Gender check for LR
    if (targetRole === 'lr' && req.user.gender !== 'female' && req.role === 'student') {
      return res.status(403).json({
        success: false,
        message: 'The Ladies Representative private channel is reserved exclusively for female students.',
      });
    }

    const division = await Division.findById(req.user.divisionId?._id || req.user.divisionId);
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });

    const repId = targetRole === 'cr' ? division.crId : division.lrId;
    if (!repId) {
      return res.status(400).json({
        success: false,
        message: `No ${targetRole.toUpperCase()} has been assigned to your division yet.`,
      });
    }

    const isAnon = isAnonymous === true || isAnonymous === 'true';

    const query = await Query.create({
      subject: subject.trim(),
      studentId: req.user._id,
      targetRole,
      assignedRepId: repId,
      divisionId: division._id,
      status: 'open',
      isAnonymous: isAnon,
      lastActivity: new Date(),
      messages: [
        {
          senderId: req.user._id,
          senderRole: req.user.role,
          message: message.trim(),
        },
      ],
    });

    // Automatically notify representative via DB and Push
    const senderDisplayName = isAnon ? 'Anonymous Student' : req.user.name;
    dispatchAutomatedNotification({
      targetUserIds: [repId],
      title: `📩 New Private Query (${targetRole.toUpperCase()})`,
      message: `${senderDisplayName}: "${subject}"`,
      type: 'query',
      relatedId: query._id,
      dataPayload: { queryId: String(query._id) },
    }).catch((e) => console.error('Auto notify query error:', e.message));

    const populated = await Query.findById(query._id)
      .populate('studentId', 'name rollNo gender avatar')
      .populate('assignedRepId', 'name rollNo role avatar')
      .populate('messages.senderId', 'name rollNo role avatar');

    res.status(201).json({ success: true, query: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Send message in existing Private Query
export const sendMessageToQuery = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    const query = await Query.findById(req.params.id);
    if (!query) return res.status(404).json({ success: false, message: 'Query not found' });

    query.messages.push({
      senderId: req.user._id,
      senderRole: req.role,
      message: message.trim(),
    });
    query.lastActivity = new Date();
    if (query.status === 'open' && (req.role === 'cr' || req.role === 'lr')) {
      query.status = 'in_progress';
    }
    await query.save();

    // Automatically notify recipient via DB and Push
    const recipientId = req.user._id.toString() === query.studentId.toString() ? query.assignedRepId : query.studentId;
    dispatchAutomatedNotification({
      targetUserIds: [recipientId],
      title: `💬 New reply in query: ${query.subject}`,
      message: `${req.user.name}: "${message.substring(0, 80)}"`,
      type: 'query',
      relatedId: query._id,
      dataPayload: { queryId: String(query._id) },
    }).catch((e) => console.error('Auto notify query reply error:', e.message));

    const populated = await Query.findById(query._id)
      .populate('studentId', 'name rollNo gender avatar')
      .populate('assignedRepId', 'name rollNo role avatar')
      .populate('messages.senderId', 'name rollNo role avatar');

    const obj = populated.toObject();
    if (
      obj.isAnonymous &&
      req.role !== 'superadmin' &&
      req.user._id.toString() !== obj.studentId?._id?.toString()
    ) {
      obj.studentId = { name: 'Anonymous Student', rollNo: '******', avatar: null };
      if (Array.isArray(obj.messages)) {
        obj.messages = obj.messages.map((m) => {
          if (m.senderRole === 'student') {
            m.senderId = { name: 'Anonymous Student', rollNo: '******', avatar: null };
          }
          return m;
        });
      }
    }

    res.json({ success: true, query: obj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update Query Status
export const updateQueryStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'open', 'in_progress', 'resolved'
    const query = await Query.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ success: true, query });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ---------------- PUBLIC DISCUSSIONS (DIVISION FORUM) ----------------

// Get Public Discussions
export const getDiscussions = async (req, res) => {
  try {
    const { search, isResolved, isPinned, subjectId } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }
    if (isResolved !== undefined) filter.isResolved = isResolved === 'true';
    if (isPinned !== undefined) filter.isPinned = isPinned === 'true';
    if (subjectId) filter.subjectId = subjectId;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const discussions = await Discussion.find(filter)
      .populate('authorId', 'name rollNo role avatar')
      .populate('subjectId', 'name code')
      .populate('answers.authorId', 'name rollNo role avatar')
      .sort({ isPinned: -1, createdAt: -1 });

    res.json({ success: true, count: discussions.length, discussions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create Public Discussion
export const createDiscussion = async (req, res) => {
  try {
    const { title, content, subjectId, tags } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const parsedTags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()).filter(Boolean) : (tags || []);

    const discussion = await Discussion.create({
      title: title.trim(),
      content: content.trim(),
      subjectId: subjectId || null,
      tags: parsedTags,
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      authorId: req.user._id,
    });

    const populated = await Discussion.findById(discussion._id)
      .populate('authorId', 'name rollNo role avatar')
      .populate('subjectId', 'name code');

    res.status(201).json({ success: true, discussion: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Add Answer to Discussion
export const addAnswer = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ success: false, message: 'Answer content is required' });
    }

    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: 'Discussion not found' });

    discussion.answers.push({
      authorId: req.user._id,
      content: content.trim(),
      likes: [],
    });
    await discussion.save();

    // Automatically notify discussion author if not self
    if (discussion.authorId.toString() !== req.user._id.toString()) {
      dispatchAutomatedNotification({
        targetUserIds: [discussion.authorId],
        title: `💡 New answer to: ${discussion.title}`,
        message: `${req.user.name} answered your question!`,
        type: 'query',
        relatedId: discussion._id,
        dataPayload: { discussionId: String(discussion._id) },
      }).catch((e) => console.error('Auto notify answer error:', e.message));
    }

    const populated = await Discussion.findById(discussion._id)
      .populate('authorId', 'name rollNo role avatar')
      .populate('answers.authorId', 'name rollNo role avatar');

    res.status(201).json({ success: true, discussion: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Toggle Pin / Mark Resolved (CR/LR or Author)
export const moderateDiscussion = async (req, res) => {
  try {
    const { isPinned, isResolved } = req.body;
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: 'Discussion not found' });

    if (isPinned !== undefined && (req.role === 'cr' || req.role === 'lr' || req.role === 'superadmin')) {
      discussion.isPinned = isPinned;
    }
    if (isResolved !== undefined) {
      discussion.isResolved = isResolved;
    }

    await discussion.save();
    res.json({ success: true, discussion });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
