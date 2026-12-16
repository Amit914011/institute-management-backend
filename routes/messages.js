// Teacher: inbox of contact-form messages
const router = require('express').Router();
const Message = require('../models/Message');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect, teacherOnly);

router.get('/', ah(async (req, res) => res.json(await Message.find().sort({ createdAt: -1 }))));

router.put(
  '/:id/read',
  ah(async (req, res) => {
    const m = await Message.findByIdAndUpdate(req.params.id, { read: req.body.read !== false }, { new: true });
    if (!m) return res.status(404).json({ message: 'Message not found' });
    res.json(m);
  })
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    const m = await Message.findByIdAndDelete(req.params.id);
    if (!m) return res.status(404).json({ message: 'Message not found' });
    res.json({ message: 'Message deleted' });
  })
);

module.exports = router;
