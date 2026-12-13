import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  imageData: { type: String, required: true },
  mimeType: { type: String, enum: ['image/png', 'image/jpeg', 'image/webp'], default: 'image/png' }
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
