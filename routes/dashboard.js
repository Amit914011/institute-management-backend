const router = require('express').Router();
const User = require('../models/User');
const Exam = require('../models/Exam');
const Fee = require('../models/Fee');
const Note = require('../models/Note');
const Result = require('../models/Result');
const Attendance = require('../models/Attendance');
const Message = require('../models/Message');
const Admission = require('../models/Admission');
const { protect } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect);

const todayStr = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// last n months as YYYY-MM, oldest first (current month last)
const lastMonths = (n) => {
  const out = [];
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - (n - 1));
  for (let i = 0; i < n; i++) {
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    d.setMonth(d.getMonth() + 1);
  }
  return out;
};

router.get(
  '/teacher',
  ah(async (req, res) => {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Teacher access only' });
    const today = todayStr();
    const month = today.slice(0, 7);
    const months = lastMonths(6);
    const [students, pendingFees, upcomingExams, todayAtt, approvedThisMonth, recentPending, unreadMessages, classAgg, feeDocs, recentResults] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Fee.countDocuments({ status: 'pending' }),
      Exam.find({ date: { $gte: today } }).sort({ date: 1 }).limit(5),
      Attendance.find({ date: today }),
      Fee.find({ status: 'approved', month }),
      Fee.find({ status: 'pending' }).populate('student', 'name rollNo className').sort({ createdAt: -1 }).limit(5),
      Message.countDocuments({ read: false }),
      User.aggregate([{ $match: { role: 'student' } }, { $group: { _id: '$className', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Fee.find({ status: 'approved', month: { $in: months } }),
      Result.find().populate('student', 'name rollNo className').sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({
      classWise: classAgg.map((c) => ({ className: c._id || 'Unassigned', count: c.count })),
      feeTrend: months.map((m) => ({ month: m, amount: feeDocs.filter((f) => f.month === m).reduce((s, f) => s + f.amount, 0) })),
      recentResults,
      unreadMessages,
      pendingAdmissions: await Admission.countDocuments({ status: 'pending' }),
      students,
      pendingFees,
      upcomingExams,
      today: {
        date: today,
        present: todayAtt.filter((a) => a.status === 'present').length,
        absent: todayAtt.filter((a) => a.status === 'absent').length,
        leave: todayAtt.filter((a) => a.status === 'leave').length,
      },
      collectedThisMonth: approvedThisMonth.reduce((sum, f) => sum + f.amount, 0),
      recentPending,
    });
  })
);

router.get(
  '/student',
  ah(async (req, res) => {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Student access only' });
    const today = todayStr();
    const month = today.slice(0, 7);
    const classFilter = { $in: ['All', req.user.className] };
    const [upcomingExams, notes, attendance, fees, lastResult] = await Promise.all([
      Exam.find({ date: { $gte: today }, className: classFilter }).sort({ date: 1 }).limit(5),
      Note.find({ className: classFilter }).sort({ createdAt: -1 }).limit(4),
      Attendance.find({ student: req.user._id, date: new RegExp('^' + month) }),
      Fee.find({ student: req.user._id, month }),
      Result.findOne({ student: req.user._id }).sort({ createdAt: -1 }),
    ]);
    const present = attendance.filter((a) => a.status === 'present').length;
    const feeThisMonth = fees.find((f) => f.status === 'approved') || fees.find((f) => f.status === 'pending') || fees[0] || null;
    res.json({
      upcomingExams,
      notes,
      attendance: {
        total: attendance.length,
        present,
        percentage: attendance.length ? Math.round((present / attendance.length) * 1000) / 10 : 0,
      },
      feeStatus: feeThisMonth ? feeThisMonth.status : 'due',
      month,
      lastResult,
    });
  })
);

module.exports = router;
