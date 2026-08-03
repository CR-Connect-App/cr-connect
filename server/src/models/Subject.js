import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
    },
    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },
    totalUnits: {
      type: Number,
      default: 5,
    },
    facultyName: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Subject', subjectSchema);
