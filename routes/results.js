const router = require('express').Router();
const Result = require('../models/Result');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect);

const fields = ['student', 'examName', 'subject', 'obtainedMarks', 'totalMarks', 'remarks'];

router.get(
  '/',
  ah(async (req, res) => {
    const filter = req.user.role === 'student' ? { student: req.user._id } : {};
    const results = await Result.find(filter)
      .populate('student', 'name rollNo className')
      .sort({ createdAt: -1 });
    res.json(results);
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
    if (Number(data.obtainedMarks) > Number(data.totalMarks)) {
      return res.status(400).json({ message: 'Obtained marks cannot be more than total marks' });
    }
    const result = await Result.create(data);
    res.status(201).json(await result.populate('student', 'name rollNo className'));
  })
);

router.put(
  '/:id',
  teacherOnly,
  ah(async (req, res) => {
    const result = await Result.findById(req.params.id);
    if (!result) return res.status(404).json({ message: 'Result not found' });
    fields.forEach((f) => {
      if (req.body[f] !== undefined) result[f] = req.body[f];
    });
    if (result.obtainedMarks > result.totalMarks) {
      return res.status(400).json({ message: 'Obtained marks cannot be more than total marks' });
    }
    await result.save();
    res.json(await result.populate('student', 'name rollNo className'));
  })
);

router.delete(
  '/:id',
  teacherOnly,
  ah(async (req, res) => {
    const result = await Result.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ message: 'Result not found' });
    res.json({ message: 'Result deleted' });
  })
);

module.exports = router;
