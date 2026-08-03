import mongoose from 'mongoose';

const divisionSchema = new mongoose.Schema(
  {
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true, // e.g. "A", "B", "C", "D"
    },
    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
      default: 1,
    },
    academicYear: {
      type: String,
      default: '2025-2026',
    },
    crId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    lrId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    roomNo: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

divisionSchema.index({ branchId: 1, semester: 1, name: 1 }, { unique: true });

export default mongoose.model('Division', divisionSchema);
