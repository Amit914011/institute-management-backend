const router = require('express').Router();
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect);

const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
const isMonth = (m) => /^\d{4}-\d{2}$/.test(m || '');

function summarize(records) {
  const s = { present: 0, absent: 0, leave: 0, total: records.length };
  records.forEach((r) => {
    s[r.status] += 1;
  });
  s.percentage = s.total ? Math.round((s.present / s.total) * 1000) / 10 : 0;
  return s;
}

// Teacher: all students with their status for a date
router.get(
  '/',
  teacherOnly,
  ah(async (req, res) => {
    const { date, className } = req.query;
    if (!isDate(date)) return res.status(400).json({ message: 'Valid date required' });
    const filter = { role: 'student' };
    if (className) filter.className = className;
    const students = await User.find(filter).sort({ className: 1, rollNo: 1 });
    const records = await Attendance.find({ date, student: { $in: students.map((s) => s._id) } });
    const map = new Map(records.map((r) => [String(r.student), r.status]));
    res.json(students.map((s) => ({ student: s, status: map.get(String(s._id)) || null })));
  })
);

// Teacher: save attendance for a date (bulk)
router.post(
  '/mark',
  teacherOnly,
  ah(async (req, res) => {
    const { date, records } = req.body;
    if (!isDate(date)) return res.status(400).json({ message: 'Valid date required' });
    if (!Array.isArray(records) || !records.length) return res.status(400).json({ message: 'No records to save' });
    const ops = records
      .filter((r) => ['present', 'absent', 'leave'].includes(r.status))
      .map((r) => ({
        updateOne: {
          filter: { date, student: r.student },
          update: { $set: { status: r.status } },
          upsert: true,
        },
      }));
    if (ops.length) await Attendance.bulkWrite(ops);
    res.json({ message: `Attendance saved for ${ops.length} students` });
  })
);

// Teacher: monthly report for all students
router.get(
  '/report',
  teacherOnly,
  ah(async (req, res) => {
    const { month, className } = req.query;
    if (!isMonth(month)) return res.status(400).json({ message: 'Valid month required' });
    const filter = { role: 'student' };
    if (className) filter.className = className;
    const students = await User.find(filter).sort({ className: 1, rollNo: 1 });
    const records = await Attendance.find({
      date: new RegExp('^' + month),
      student: { $in: students.map((s) => s._id) },
    });
    const byStudent = new Map();
    records.forEach((r) => {
      const k = String(r.student);
      if (!byStudent.has(k)) byStudent.set(k, []);
      byStudent.get(k).push(r);
    });
    res.json(students.map((s) => ({ student: s, ...summarize(byStudent.get(String(s._id)) || []) })));
  })
);

// Student: own attendance for a month
router.get(
  '/my',
  ah(async (req, res) => {
    const { month } = req.query;
    if (!isMonth(month)) return res.status(400).json({ message: 'Valid month required' });
    const records = await Attendance.find({ student: req.user._id, date: new RegExp('^' + month) }).sort({ date: 1 });
    res.json({ records, summary: summarize(records) });
  })
);

module.exports = router;
