import mongoose from 'mongoose';

const reactionSchema = new mongoose.Schema(
  {
    emoji: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, default: '' },
  },
  { _id: false }
);

const noteLinkSchema = new mongoose.Schema(
  {
    noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true },
    title: { type: String, default: '' },
    subjectName: { type: String, default: '' },
    unit: { type: Number, default: 1 },
    fileUrl: { type: String, default: '' },
    fileType: { type: String, default: 'pdf' },
    fileSize: { type: String, default: '' },
  },
  { _id: false }
);

const replyToSchema = new mongoose.Schema(
  {
    messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMessage', required: true },
    senderName: { type: String, default: '' },
    preview: { type: String, default: '' },
  },
  { _id: false }
);

const chatMessageSchema = new mongoose.Schema(
  {
    channelType: {
      type: String,
      enum: ['public', 'cr_private', 'lr_private'],
      required: true,
    },
    divisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Division',
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderRole: {
      type: String,
      enum: ['student', 'cr', 'lr', 'superadmin'],
      required: true,
    },
    // For private channels: the other participant (student or rep)
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    message: {
      type: String,
      default: '',
      trim: true,
    },
    messageType: {
      type: String,
      enum: ['text', 'note_link', 'system'],
      default: 'text',
    },
    noteLink: {
      type: noteLinkSchema,
      default: null,
    },
    replyTo: {
      type: replyToSchema,
      default: null,
    },
    reactions: {
      type: [reactionSchema],
      default: [],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Compound indexes for fast lookups
chatMessageSchema.index({ divisionId: 1, channelType: 1, createdAt: -1 });
chatMessageSchema.index({ divisionId: 1, channelType: 1, senderId: 1, receiverId: 1, createdAt: -1 });
chatMessageSchema.index({ divisionId: 1, isPinned: 1 });

export default mongoose.model('ChatMessage', chatMessageSchema);
