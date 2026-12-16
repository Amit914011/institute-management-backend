// Teacher: manage courses shown on the public website
const router = require('express').Router();
const Course = require('../models/Course');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect, teacherOnly);

const fields = ['title', 'description', 'duration', 'classes', 'fee', 'icon'];
const pick = (body) => {
  const d = {};
  fields.forEach((f) => {
    if (body[f] !== undefined) d[f] = body[f];
  });
  return d;
};

router.get('/', ah(async (req, res) => res.json(await Course.find().sort({ createdAt: 1 }))));

router.post('/', ah(async (req, res) => res.status(201).json(await Course.create(pick(req.body)))));

router.put(
  '/:id',
  ah(async (req, res) => {
    const c = await Course.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
    if (!c) return res.status(404).json({ message: 'Course not found' });
    res.json(c);
  })
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    const c = await Course.findByIdAndDelete(req.params.id);
    if (!c) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted' });
  })
);

module.exports = router;
