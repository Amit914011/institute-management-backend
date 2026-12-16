const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true }, // YYYY-MM  (fee for which month)
    amount: { type: Number, required: true, min: 1 },
    payerName: { type: String, default: '' },
    payerPhone: { type: String, default: '' },
    transactionId: { type: String, default: '' },
    note: { type: String, default: '' },
    screenshot: { type: String, default: '' }, // uploads/xxx.png
    mode: { type: String, enum: ['online', 'cash'], default: 'online' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    remark: { type: String, default: '' }, // teacher remark (reason for rejection etc.)
    receiptNo: { type: String, default: '' },
    approvedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Fee', feeSchema);
