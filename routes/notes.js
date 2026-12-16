const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const Note = require('../models/Note');
const upload = require('../middleware/upload');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect);

const fields = ['title', 'subject', 'className', 'content'];

function removeFile(rel) {
  if (rel) fs.unlink(path.join(__dirname, '..', rel), () => {});
}

router.get(
  '/',
  ah(async (req, res) => {
    const filter = {};
    if (req.user.role === 'student') filter.className = { $in: ['All', req.user.className] };
    res.json(await Note.find(filter).sort({ createdAt: -1 }));
  })
);

router.post(
  '/',
  teacherOnly,
  upload.single('file'),
  ah(async (req, res) => {
    const data = {};
    fields.forEach((f) => {
      if (req.body[f] !== undefined) data[f] = req.body[f];
    });
    if (!data.className) data.className = 'All';
    if (req.file) {
      data.file = 'uploads/' + req.file.filename;
      data.fileName = req.file.originalname;
    }
    res.status(201).json(await Note.create(data));
  })
);

router.put(
  '/:id',
  teacherOnly,
  upload.single('file'),
  ah(async (req, res) => {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    fields.forEach((f) => {
      if (req.body[f] !== undefined) note[f] = req.body[f];
    });
    if (req.file) {
      removeFile(note.file);
      note.file = 'uploads/' + req.file.filename;
      note.fileName = req.file.originalname;
    }
    await note.save();
    res.json(note);
  })
);

router.delete(
  '/:id',
  teacherOnly,
  ah(async (req, res) => {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    removeFile(note.file);
    res.json({ message: 'Note deleted' });
  })
);

module.exports = router;
