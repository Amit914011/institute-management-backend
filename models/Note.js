const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, default: 'General', trim: true },
    className: { type: String, default: 'All', trim: true },
    content: { type: String, default: '' },
    file: { type: String, default: '' },
    fileName: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Note', noteSchema);
