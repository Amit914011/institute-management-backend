const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const Fee = require('../models/Fee');
const User = require('../models/User');
const upload = require('../middleware/upload');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect);

const isMonth = (m) => /^\d{4}-\d{2}$/.test(m || '');

async function nextReceiptNo() {
  const count = await Fee.countDocuments({ receiptNo: { $ne: '' } });
  return 'RCPT-' + String(count + 1).padStart(4, '0');
}

function removeFile(rel) {
  if (!rel) return;
  const p = path.join(__dirname, '..', rel);
  fs.unlink(p, () => {});
}

// ---------- Student ----------
router.get(
  '/my',
  ah(async (req, res) => {
    const fees = await Fee.find({ student: req.user._id }).sort({ month: -1, createdAt: -1 });
    res.json(fees);
  })
);

router.post(
  '/pay',
  upload.single('screenshot'),
  ah(async (req, res) => {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Only students can submit payments' });
    const { month, payerName, payerPhone, transactionId, note } = req.body;
    if (!isMonth(month)) return res.status(400).json({ message: 'Select fee month' });
    if (!req.file) return res.status(400).json({ message: 'Payment screenshot is required' });
    if (!payerName || !payerPhone || !transactionId) {
      removeFile('uploads/' + req.file.filename);
      return res.status(400).json({ message: 'Name, phone and transaction ID are required' });
    }
    const existing = await Fee.findOne({ student: req.user._id, month, status: { $in: ['pending', 'approved'] } });
    if (existing) {
      removeFile('uploads/' + req.file.filename);
      return res.status(400).json({ message: `Fee for this month is already ${existing.status}` });
    }
    const amount = req.user.monthlyFee > 0 ? req.user.monthlyFee : Number(req.body.amount);
    if (!amount) {
      removeFile('uploads/' + req.file.filename);
      return res.status(400).json({ message: 'Amount is required' });
    }
    const fee = await Fee.create({
      student: req.user._id,
      month,
      amount,
      payerName,
      payerPhone,
      transactionId,
      note,
      screenshot: 'uploads/' + req.file.filename,
      mode: 'online',
      status: 'pending',
    });
    res.status(201).json(fee);
  })
);

// ---------- Teacher ----------
router.get(
  '/',
  teacherOnly,
  ah(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const fees = await Fee.find(filter)
      .populate('student', 'name rollNo className')
      .sort({ createdAt: -1 });
    res.json(fees);
  })
);

// Teacher adds a cash / offline receipt (approved directly)
router.post(
  '/manual',
  teacherOnly,
  ah(async (req, res) => {
    const { student, month, amount, note } = req.body;
    if (!student || !isMonth(month) || !amount) {
      return res.status(400).json({ message: 'Student, month and amount are required' });
    }
    const stu = await User.findOne({ _id: student, role: 'student' });
    if (!stu) return res.status(404).json({ message: 'Student not found' });
    const existing = await Fee.findOne({ student, month, status: { $in: ['pending', 'approved'] } });
    if (existing) return res.status(400).json({ message: `Fee for this month is already ${existing.status}` });
    const fee = await Fee.create({
      student,
      month,
      amount,
      payerName: stu.parentName || stu.name,
      payerPhone: stu.phone || '',
      note,
      mode: 'cash',
      status: 'approved',
      receiptNo: await nextReceiptNo(),
      approvedAt: new Date(),
    });
    res.status(201).json(await fee.populate('student', 'name rollNo className'));
  })
);

router.put(
  '/:id/status',
  teacherOnly,
  ah(async (req, res) => {
    const { status, remark } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const fee = await Fee.findById(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    if (status === 'approved' && fee.status !== 'approved') {
      const clash = await Fee.findOne({ _id: { $ne: fee._id }, student: fee.student, month: fee.month, status: 'approved' });
      if (clash) return res.status(400).json({ message: 'This month is already approved for this student' });
      fee.receiptNo = fee.receiptNo || (await nextReceiptNo());
      fee.approvedAt = new Date();
    }
    fee.status = status;
    fee.remark = remark || '';
    await fee.save();
    res.json(await fee.populate('student', 'name rollNo className'));
  })
);

router.delete(
  '/:id',
  teacherOnly,
  ah(async (req, res) => {
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    removeFile(fee.screenshot);
    res.json({ message: 'Fee record deleted' });
  })
);

module.exports = router;
