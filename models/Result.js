const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    examName: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    obtainedMarks: { type: Number, required: true, min: 0 },
    totalMarks: { type: Number, required: true, min: 1 },
    remarks: { type: String, default: '' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

resultSchema.virtual('percentage').get(function () {
  return Math.round((this.obtainedMarks / this.totalMarks) * 1000) / 10;
});

resultSchema.virtual('grade').get(function () {
  const p = (this.obtainedMarks / this.totalMarks) * 100;
  if (p >= 90) return 'A+';
  if (p >= 80) return 'A';
  if (p >= 70) return 'B+';
  if (p >= 60) return 'B';
  if (p >= 50) return 'C';
  if (p >= 33) return 'D';
  return 'F';
});

module.exports = mongoose.model('Result', resultSchema);
