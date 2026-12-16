const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true, trim: true, maxlength: 80 },
    parentName: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, default: '', trim: true, maxlength: 100 },
    appliedClass: { type: String, required: true, trim: true, maxlength: 30 },
    dob: { type: String, default: '' },
    gender: { type: String, default: '' },
    previousSchool: { type: String, default: '', trim: true, maxlength: 120 },
    address: { type: String, default: '', trim: true, maxlength: 250 },
    message: { type: String, default: '', trim: true, maxlength: 1000 },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
    remark: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admission', admissionSchema);
