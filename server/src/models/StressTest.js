import mongoose from 'mongoose';

const CohortScoreSchema = new mongoose.Schema(
  {
    generationSlug: { type: String, required: true },
    name: { type: String, required: true },
    color: String,
    resonanceScore: { type: Number, required: true, min: 0, max: 100 },
    sentiment: { type: String, enum: ['Strong Fit', 'Mixed', 'Friction Alert'] },
    frictionFlags: [{ type: String }],
    resonanceDrivers: [{ type: String }],
    suggestedEdit: { type: String },
  },
  { _id: false }
);

const StressTestSchema = new mongoose.Schema(
  {
    title: { type: String, default: 'Message Audit', trim: true },
    category: {
      type: String,
      enum: ['job_posting', 'marketing', 'policy', 'ui_copy', 'general'],
      default: 'general',
    },
    inputText: { type: String, required: true },
    targetGenerations: [{ type: String }],
    overallHarmonyScore: { type: Number, required: true },
    cohortScores: [CohortScoreSchema],
    unifiedRewrite: { type: String, required: true },
    aiMode: { type: String, default: 'era-engine' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const StressTest = mongoose.model('StressTest', StressTestSchema);
