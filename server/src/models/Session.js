import mongoose from 'mongoose';
import { env } from '../config/env.js';

const sessionSchema = new mongoose.Schema({
  guestId: { type: String, required: true, unique: true, index: true },
  ipHash: { type: String, index: true },
  language: { type: String, default: 'en' },
  createdAt: { type: Date, default: Date.now },
  // TTL index: Mongo removes inactive guest sessions automatically.
  lastSeen: { type: Date, default: Date.now, index: { expires: env.sessionTtlHours * 3600 } },
});

export const Session = mongoose.model('Session', sessionSchema);
