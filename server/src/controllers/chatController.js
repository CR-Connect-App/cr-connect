import ChatMessage from '../models/ChatMessage.js';
import Division from '../models/Division.js';
import User from '../models/User.js';
import Note from '../models/Note.js';
import { getIO } from '../socket.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

// ─── GET MESSAGES (public or private, paginated) ────────────────────────
export const getChatMessages = async (req, res) => {
  try {
    const { channelType = 'public', receiverId, page = 1, limit = 50, search, pinnedOnly } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    if (!divisionId && req.role !== 'superadmin') {
      return res.status(400).json({ success: false, message: 'Division context required' });
    }

    const filter = { divisionId, channelType, isDeleted: false };

    // For private channels, scope to the student-rep pair
    if (channelType === 'cr_private' || channelType === 'lr_private') {
      if (req.role === 'student') {
        // Student sees only their own thread with the rep
        filter.$or = [
          { senderId: req.user._id },
          { receiverId: req.user._id },
        ];
      } else if (req.role === 'cr' || req.role === 'lr') {
        // Rep viewing a specific student's thread
        if (receiverId) {
          filter.$or = [
            { senderId: req.user._id, receiverId },
            { senderId: receiverId, receiverId: req.user._id },
          ];
        }
        // If no receiverId, they want the thread list (handled by getPrivateThreads)
      }
    }

    if (pinnedOnly === 'true') {
      filter.isPinned = true;
    }

    if (search) {
      filter.message = { $regex: search, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await ChatMessage.countDocuments(filter);

    const messages = await ChatMessage.find(filter)
      .populate('senderId', 'name rollNo role avatar gender')
      .populate('receiverId', 'name rollNo role avatar gender')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Return in chronological order for the UI
    messages.reverse();

    res.json({
      success: true,
      messages,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
        hasMore: skip + messages.length < total,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── SEND MESSAGE ───────────────────────────────────────────────────────
export const sendChatMessage = async (req, res) => {
  try {
    const { channelType = 'public', message, receiverId, replyTo, noteId } = req.body;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    if (!divisionId && req.role !== 'superadmin') {
      return res.status(400).json({ success: false, message: 'Division context required' });
    }

    if (!message && !noteId) {
      return res.status(400).json({ success: false, message: 'Message or note link is required' });
    }

    // Build message data
    const msgData = {
      channelType,
      divisionId,
      senderId: req.user._id,
      senderRole: req.role,
      message: message?.trim() || '',
      messageType: 'text',
    };

    // Private channel: validate receiver
    if (channelType === 'cr_private' || channelType === 'lr_private') {
      const targetRole = channelType === 'cr_private' ? 'cr' : 'lr';

      if (req.role === 'student') {
        // Student is messaging the rep; find rep from division
        const division = await Division.findById(divisionId);
        const repId = targetRole === 'cr' ? division?.crId : division?.lrId;
        if (!repId) {
          return res.status(400).json({
            success: false,
            message: `No ${targetRole.toUpperCase()} assigned to your division yet.`,
          });
        }
        msgData.receiverId = repId;
      } else {
        // Rep is replying to a specific student
        if (!receiverId) {
          return res.status(400).json({ success: false, message: 'receiverId is required for rep replies' });
        }
        msgData.receiverId = receiverId;
      }
    }

    // Reply-to reference
    if (replyTo) {
      const original = await ChatMessage.findById(replyTo).populate('senderId', 'name');
      if (original) {
        msgData.replyTo = {
          messageId: original._id,
          senderName: original.senderId?.name || 'Unknown',
          preview: original.message?.substring(0, 80) || '[Note Link]',
        };
      }
    }

    // Note link card (share from Notes Hub)
    if (noteId) {
      const note = await Note.findById(noteId).populate('subjectId', 'name');
      if (note) {
        msgData.messageType = 'note_link';
        msgData.noteLink = {
          noteId: note._id,
          title: note.title,
          subjectName: note.subjectId?.name || '',
          unit: note.unit,
          fileUrl: note.fileUrl,
          fileType: note.fileType,
          fileSize: note.fileSize,
        };
        if (!msgData.message) {
          msgData.message = `📚 Shared: ${note.title}`;
        }
      }
    }

    const chatMsg = await ChatMessage.create(msgData);
    const populated = await ChatMessage.findById(chatMsg._id)
      .populate('senderId', 'name rollNo role avatar gender')
      .populate('receiverId', 'name rollNo role avatar gender');

    // Emit via Socket.IO
    const divisionIdStr = String(divisionId);
    const senderIdStr = String(populated.senderId?._id || populated.senderId);
    const receiverIdStr = populated.receiverId ? String(populated.receiverId?._id || populated.receiverId) : null;

    const io = getIO();
    if (io) {
      // Always emit to division chat room
      io.to(`division_chat_${divisionIdStr}`).emit('new_chat_message', populated);

      // Also emit to specific user rooms if private
      if (receiverIdStr) {
        io.to(`user_${receiverIdStr}`).to(`user_${senderIdStr}`).emit('new_chat_message', populated);
        const roomKey = `private_chat_${divisionIdStr}_${channelType}_${[senderIdStr, receiverIdStr].sort().join('_')}`;
        io.to(roomKey).emit('new_chat_message', populated);
      }
    }

    // Automatically dispatch push and in-app notifications
    try {
      const isPublic = channelType === 'public';
      const isCRPrivate = channelType === 'cr_private';
      const isLRPrivate = channelType === 'lr_private';

      let targetUserIds = undefined;
      let targetGender = undefined;
      let notifTitle = `${populated.senderId?.name || 'Classmate'}`;

      if (isPublic) {
        notifTitle = `💬 ${populated.senderId?.name || 'Classmate'} (Division Chat)`;
      } else if (isCRPrivate) {
        notifTitle = `🛡️ CR Desk: ${populated.senderId?.name || 'Student'}`;
        if (receiverIdStr) {
          targetUserIds = [receiverIdStr];
        } else {
          // If student is sending to CR, find all CRs/LRs in the division
          const crUsers = await User.find({ divisionId, role: { $in: ['cr', 'lr'] }, isActive: true }).select('_id');
          targetUserIds = crUsers.map((u) => u._id.toString());
        }
      } else if (isLRPrivate) {
        notifTitle = `🌸 Girls Desk: ${populated.senderId?.name || 'LR'}`;
        if (receiverIdStr) {
          targetUserIds = [receiverIdStr];
        } else {
          // If female student is sending to LR, find LR in the division
          const lrUsers = await User.find({ divisionId, role: 'lr', isActive: true }).select('_id');
          targetUserIds = lrUsers.map((u) => u._id.toString());
        }
      }

      const snippet = populated.message || (populated.attachments?.length ? 'Sent an attachment' : 'New message');
      const truncated = snippet.length > 90 ? `${snippet.substring(0, 87)}...` : snippet;

      dispatchAutomatedNotification({
        divisionId: isPublic ? divisionIdStr : undefined,
        gender: targetGender,
        targetUserIds,
        excludeUserId: senderIdStr,
        title: notifTitle,
        message: truncated,
        type: 'chat',
        relatedId: populated._id,
        dataPayload: {
          channelType,
          divisionId: divisionIdStr,
          senderId: senderIdStr,
        },
      }).catch((e) => console.error('Chat auto notify error:', e.message));
    } catch (notifErr) {
      console.warn('Non-blocking chat notification error:', notifErr.message);
    }

    res.status(201).json({ success: true, chatMessage: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADD / TOGGLE REACTION ──────────────────────────────────────────────
export const addReaction = async (req, res) => {
  try {
    const { emoji } = req.body;
    const msg = await ChatMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });

    const existingIdx = msg.reactions.findIndex(
      (r) => r.userId.toString() === req.user._id.toString() && r.emoji === emoji
    );

    if (existingIdx >= 0) {
      msg.reactions.splice(existingIdx, 1);
    } else {
      msg.reactions.push({
        emoji,
        userId: req.user._id,
        userName: req.user.name || '',
      });
    }

    await msg.save();

    const divisionIdStr = msg.divisionId.toString();
    const senderIdStr = msg.senderId ? msg.senderId.toString() : '';
    const receiverIdStr = msg.receiverId ? msg.receiverId.toString() : '';

    const io = getIO();
    if (io) {
      io.to(`division_chat_${divisionIdStr}`).emit('chat_reaction_updated', {
        messageId: msg._id,
        reactions: msg.reactions,
      });
      if (receiverIdStr) {
        io.to(`user_${receiverIdStr}`).to(`user_${senderIdStr}`).emit('chat_reaction_updated', {
          messageId: msg._id,
          reactions: msg.reactions,
        });
      }
    }

    res.json({ success: true, reactions: msg.reactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── DELETE MESSAGE ─────────────────────────────────────────────────────
export const deleteChatMessage = async (req, res) => {
  try {
    const msg = await ChatMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });

    // Author can delete own; CR/LR/Admin can moderate any
    const isAuthor = msg.senderId.toString() === req.user._id.toString();
    const isModerator = req.role === 'cr' || req.role === 'lr' || req.role === 'superadmin';

    if (!isAuthor && !isModerator) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this message' });
    }

    msg.isDeleted = true;
    msg.message = 'This message was deleted';
    msg.noteLink = null;
    msg.reactions = [];
    await msg.save();

    const divisionIdStr = msg.divisionId.toString();
    const senderIdStr = msg.senderId ? msg.senderId.toString() : '';
    const receiverIdStr = msg.receiverId ? msg.receiverId.toString() : '';

    const io = getIO();
    if (io) {
      io.to(`division_chat_${divisionIdStr}`).emit('chat_message_deleted', { messageId: msg._id });
      if (receiverIdStr) {
        io.to(`user_${receiverIdStr}`).to(`user_${senderIdStr}`).emit('chat_message_deleted', { messageId: msg._id });
      }
    }

    res.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PIN / UNPIN MESSAGE (CR/LR/Admin only) ─────────────────────────────
export const togglePinChatMessage = async (req, res) => {
  try {
    const msg = await ChatMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });

    msg.isPinned = !msg.isPinned;
    await msg.save();

    const divisionIdStr = msg.divisionId.toString();
    const io = getIO();
    if (io) {
      io.to(`division_chat_${divisionIdStr}`).emit('chat_pin_toggled', {
        messageId: msg._id,
        isPinned: msg.isPinned,
      });
    }

    res.json({ success: true, isPinned: msg.isPinned });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET PRIVATE THREADS (CR/LR inbox view) ─────────────────────────────
export const getPrivateThreads = async (req, res) => {
  try {
    const { channelType = 'cr_private' } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    if (!divisionId) {
      return res.status(400).json({ success: false, message: 'Division context required' });
    }

    // Find distinct students who have messaged in this channel
    const pipeline = [
      {
        $match: {
          divisionId: divisionId,
          channelType,
          isDeleted: false,
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: {
            studentId: {
              $cond: [
                { $eq: ['$senderRole', 'student'] },
                '$senderId',
                '$receiverId',
              ],
            },
          },
          lastMessage: { $first: '$message' },
          lastMessageTime: { $first: '$createdAt' },
          messageCount: { $sum: 1 },
        },
      },
      { $sort: { lastMessageTime: -1 } },
    ];

    const threads = await ChatMessage.aggregate(pipeline);

    // Populate student info
    const studentIds = threads.map((t) => t._id.studentId).filter(Boolean);
    const students = await User.find({ _id: { $in: studentIds } }).select('name rollNo gender avatar');
    const studentMap = {};
    students.forEach((s) => {
      studentMap[s._id.toString()] = s;
    });

    const enrichedThreads = threads
      .filter((t) => t._id.studentId)
      .map((t) => ({
        studentId: t._id.studentId,
        student: studentMap[t._id.studentId.toString()] || null,
        lastMessage: t.lastMessage,
        lastMessageTime: t.lastMessageTime,
        messageCount: t.messageCount,
      }));

    res.json({ success: true, threads: enrichedThreads });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── EDIT MESSAGE ───────────────────────────────────────────────────────
export const editChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const msg = await ChatMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });

    if (msg.senderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only edit your own messages' });
    }

    msg.message = message.trim();
    msg.isEdited = true;
    await msg.save();

    const divisionIdStr = msg.divisionId.toString();
    const senderIdStr = msg.senderId ? msg.senderId.toString() : '';
    const receiverIdStr = msg.receiverId ? msg.receiverId.toString() : '';

    const io = getIO();
    if (io) {
      io.to(`division_chat_${divisionIdStr}`).emit('chat_message_edited', {
        messageId: msg._id,
        message: msg.message,
        isEdited: true,
      });
      if (receiverIdStr) {
        io.to(`user_${receiverIdStr}`).to(`user_${senderIdStr}`).emit('chat_message_edited', {
          messageId: msg._id,
          message: msg.message,
          isEdited: true,
        });
      }
    }

    res.json({ success: true, message: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
