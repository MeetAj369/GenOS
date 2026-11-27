import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    birthYear: { type: Number, min: 1883, max: 2069, default: 1998 },
    preferredEraSlug: { type: String, default: 'default' },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', UserSchema);
