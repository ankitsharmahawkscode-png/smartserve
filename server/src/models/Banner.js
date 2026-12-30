import mongoose from 'mongoose';

export default mongoose.model('Banner', new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  image: { type: String, required: true, match: /^(https:\/\/|\/)/ },
  link: { type: String, required: true, match: /^(https:\/\/|\/)/ },
  active: { type: Boolean, default: true },
}, { timestamps: true }));