import mongoose from 'mongoose';

const DnaBreakdownItemSchema = new mongoose.Schema(
  {
    generationSlug: { type: String, required: true },
    name: { type: String, required: true },
    shortName: String,
    percentage: { type: Number, required: true },
    color: String,
  },
  { _id: false }
);

const DnaProfileSchema = new mongoose.Schema(
  {
    displayName: { type: String, default: 'Anonymous Explorer', trim: true },
    birthYear: { type: Number, required: true, min: 1883, max: 2069 },
    chronologicalSlug: { type: String, required: true },
    chronologicalName: { type: String, required: true },
    dominantBehavioralSlug: { type: String, required: true },
    dominantBehavioralName: { type: String, required: true },
    cuspStatus: { type: String, enum: ['core', 'cusper'], default: 'core' },
    cuspNeighbors: [{ type: String }],
    eraDriftYears: { type: Number, default: 0 },
    archetypeTitle: { type: String, required: true },
    aiSummary: { type: String, required: true },
    dnaBreakdown: [DnaBreakdownItemSchema],
    behavioralScores: {
      digitalNative: Number,
      institutionalTrust: Number,
      collectivism: Number,
      aiReadiness: Number,
      mediaVelocity: Number,
      autonomyDrive: Number,
    },
    answers: { type: Map, of: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const DnaProfile = mongoose.model('DnaProfile', DnaProfileSchema);
