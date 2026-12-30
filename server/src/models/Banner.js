const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  image: { type: String, required: true, match: /^(https:\/\/|\/)/ },
  link: { type: String, required: true, match: /^(https:\/\/|\/)/ },
  active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Banner', bannerSchema);