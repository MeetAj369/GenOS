import mongoose from 'mongoose';

const DebateResponseSchema = new mongoose.Schema(
  {
    generationSlug: { type: String, required: true },
    generationName: { type: String, required: true },
    rank: Number,
    badgeColor: String,
    years: String,
    stance: { type: String, required: true },
    argument: { type: String, required: true },
    eraQuote: { type: String, default: '' },
    keyPriority: { type: String, default: '' },
  },
  { _id: false }
);

const DebateSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true, trim: true },
    category: { type: String, default: 'Society & Work' },
    participants: [{ type: String, required: true }],
    responses: [DebateResponseSchema],
    synthesis: {
      consensus: String,
      clashPoints: String,
      bridgeRecommendation: String,
    },
    aiMode: { type: String, default: 'era-engine' },
    upvotes: { type: Number, default: 0 },
    isPublic: { type: Boolean, default: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'Guest Explorer' },
  },
  { timestamps: true }
);

export const Debate = mongoose.model('Debate', DebateSchema);
