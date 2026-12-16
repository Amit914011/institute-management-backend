const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    duration: { type: String, default: '' }, // e.g. "1 Year"
    classes: { type: String, default: '' }, // e.g. "Class 9 - 10"
    fee: { type: Number, default: 0 }, // monthly fee
    icon: { type: String, default: '📘' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
