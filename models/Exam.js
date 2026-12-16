const mongoose = require('mongoose');

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    className: { type: String, default: 'All', trim: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, default: '' },
    totalMarks: { type: Number, default: 100 },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exam', examSchema);
