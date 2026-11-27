import mongoose from 'mongoose';
const querySchema = new mongoose.Schema({
  userId: { type: String },
  text: { type: String, required: true }, language: { type: String, default: 'en' },
  answer: String, confidence: Number, status: { type: String, default: 'resolved' }
}, { timestamps: true });
export default mongoose.model('Query', querySchema);
