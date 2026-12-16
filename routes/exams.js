const router = require('express').Router();
const Exam = require('../models/Exam');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect);

const fields = ['title', 'subject', 'className', 'date', 'time', 'totalMarks', 'description'];

router.get(
  '/',
  ah(async (req, res) => {
    const filter = {};
    if (req.user.role === 'student') filter.className = { $in: ['All', req.user.className] };
    const exams = await Exam.find(filter).sort({ date: 1, time: 1 });
    res.json(exams);
  })
);

router.post(
  '/',
  teacherOnly,
  ah(async (req, res) => {
    const data = {};
    fields.forEach((f) => {
      if (req.body[f] !== undefined) data[f] = req.body[f];
    });
    if (!data.className) data.className = 'All';
    const exam = await Exam.create(data);
    res.status(201).json(exam);
  })
);

router.put(
  '/:id',
  teacherOnly,
  ah(async (req, res) => {
    const data = {};
    fields.forEach((f) => {
      if (req.body[f] !== undefined) data[f] = req.body[f];
    });
    const exam = await Exam.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json(exam);
  })
);

router.delete(
  '/:id',
  teacherOnly,
  ah(async (req, res) => {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json({ message: 'Exam deleted' });
  })
);

module.exports = router;
