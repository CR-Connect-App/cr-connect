import mongoose from 'mongoose';

const branchSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: true,
    },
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
    description: {
      type: String,
      default: '',
    },
    durationYears: {
      type: Number,
      default: 4,
    },
  },
  { timestamps: true }
);

branchSchema.index({ collegeId: 1, code: 1 }, { unique: true });

export default mongoose.model('Branch', branchSchema);
