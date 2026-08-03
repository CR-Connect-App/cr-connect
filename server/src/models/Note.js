import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    semester: {
      type: Number,
      required: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    unit: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    fileType: {
      type: String,
      enum: ['pdf', 'image', 'ppt', 'doc', 'video', 'link', 'other'],
      default: 'pdf',
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileSize: {
      type: String,
      default: '',
    },
    externalLink: {
      type: String,
      default: '',
    },
    divisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Division',
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved', // CR/LR uploads auto-approved, student uploads might be pending
    },
    downloadsCount: {
      type: Number,
      default: 0,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    uploaderRole: {
      type: String,
      enum: ['cr', 'lr', 'superadmin'],
      default: 'cr',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  { timestamps: true }
);

noteSchema.index({ divisionId: 1, semester: 1, subjectId: 1, unit: 1 });

export default mongoose.model('Note', noteSchema);
