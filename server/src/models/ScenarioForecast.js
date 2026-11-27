import mongoose from 'mongoose';

const ScenarioForecastSchema = new mongoose.Schema(
  {
    targetGeneration: {
      type: String,
      enum: ['beta', 'gamma', 'delta'],
      required: true,
    },
    targetName: { type: String, required: true },
    yearWindow: { type: String, required: true },
    sliders: {
      aiAutonomy: { type: Number, min: 0, max: 100, required: true },
      spatialComputing: { type: Number, min: 0, max: 100, required: true },
      longevityWorkweek: { type: Number, min: 0, max: 100, required: true },
      climateUrbanShift: { type: Number, min: 0, max: 100, required: true },
    },
    title: { type: String, required: true },
    headline: { type: String, required: true },
    educationOutlook: { type: String, required: true },
    careerLandscape: { type: String, required: true },
    socialNorms: { type: String, required: true },
    dailyInterface: { type: String, required: true },
    riskWatchouts: [{ type: String }],
    emergingRoles: [{ type: String }],
    aiMode: { type: String, default: 'era-engine' },
    upvotes: { type: Number, default: 0 },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, default: 'Futurist Guest' },
  },
  { timestamps: true }
);

export const ScenarioForecast = mongoose.model('ScenarioForecast', ScenarioForecastSchema);
