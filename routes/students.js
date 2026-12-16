const router = require('express').Router();
const User = require('../models/User');
const Result = require('../models/Result');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect, teacherOnly);

const fields = ['name', 'rollNo', 'className', 'phone', 'parentName', 'email', 'address', 'monthlyFee'];

router.get(
  '/',
  ah(async (req, res) => {
    const students = await User.find({ role: 'student' }).sort({ className: 1, rollNo: 1 });
    res.json(students);
  })
);

router.post(
  '/',
  ah(async (req, res) => {
    const { name, rollNo, className } = req.body;
    if (!name || !rollNo || !className) {
      return res.status(400).json({ message: 'Name, Roll No and Class are required' });
    }
    const data = { role: 'student' };
    fields.forEach((f) => {
      if (req.body[f] !== undefined) data[f] = req.body[f];
    });
    data.username = String(rollNo).trim().toLowerCase();
    data.password = req.body.password || 'student123';
    const student = await User.create(data);
    res.status(201).json(student);
  })
);

router.put(
  '/:id',
  ah(async (req, res) => {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    fields.forEach((f) => {
      if (req.body[f] !== undefined) student[f] = req.body[f];
    });
    if (req.body.rollNo) student.username = String(req.body.rollNo).trim().toLowerCase();
    if (req.body.password) student.password = req.body.password;
    await student.save();
    res.json(student);
  })
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: 'student' });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    await Promise.all([
      Result.deleteMany({ student: student._id }),
      Attendance.deleteMany({ student: student._id }),
      Fee.deleteMany({ student: student._id }),
    ]);
    res.json({ message: 'Student deleted' });
  })
);

module.exports = router;
