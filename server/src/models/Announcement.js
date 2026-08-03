import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: [
        'exam',
        'submission',
        'workshop',
        'industrial_visit',
        'hackathon',
        'placement',
        'holiday',
        'emergency',
        'general',
      ],
      default: 'general',
    },
    divisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Division',
      default: null,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isGirlsOnly: {
      type: Boolean,
      default: false,
    },
    isEmergency: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'creatorModel',
      required: true,
    },
    creatorModel: {
      type: String,
      enum: ['User', 'Admin'],
      default: 'User',
    },
    attachments: [
      {
        fileName: String,
        fileUrl: String,
        fileType: String,
      },
    ],
  },
  { timestamps: true }
);

announcementSchema.index({ divisionId: 1, isPinned: -1, createdAt: -1 });

export default mongoose.model('Announcement', announcementSchema);
