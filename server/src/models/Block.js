import mongoose from 'mongoose';

const blockSchema = new mongoose.Schema({
  blockerId: { type: String, required: true },
  blockedId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, index: { expires: 60 * 60 * 24 * 7 } },
});
blockSchema.index({ blockerId: 1, blockedId: 1 }, { unique: true });
blockSchema.index({ blockedId: 1 });

export const Block = mongoose.model('Block', blockSchema);
