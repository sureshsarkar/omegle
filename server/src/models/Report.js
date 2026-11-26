import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  reporterId: { type: String, required: true, index: true },
  reportedId: { type: String, required: true, index: true },
  reason: { type: String, enum: ['nudity', 'harassment', 'spam', 'underage', 'violence', 'other'], required: true },
  details: { type: String, maxlength: 500, default: '' },
  // Only the last few text messages are kept as evidence, never audio/video.
  createdAt: { type: Date, default: Date.now, index: { expires: 60 * 60 * 24 * 30 } },
});

export const Report = mongoose.model('Report', reportSchema);
