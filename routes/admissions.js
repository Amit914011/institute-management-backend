// Teacher: review admission requests that came from the public website
const router = require('express').Router();
const Admission = require('../models/Admission');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect, teacherOnly);

router.get('/', ah(async (req, res) => res.json(await Admission.find().sort({ createdAt: -1 }))));

router.put(
  '/:id/status',
  ah(async (req, res) => {
    const { status, remark } = req.body;
    if (!['pending', 'accepted', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const a = await Admission.findByIdAndUpdate(req.params.id, { status, remark: remark || '' }, { new: true });
    if (!a) return res.status(404).json({ message: 'Request not found' });
    res.json(a);
  })
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    const a = await Admission.findByIdAndDelete(req.params.id);
    if (!a) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: 'Deleted' });
  })
);

module.exports = router;
