// Teacher: manage website content (news, gallery, faculty, toppers, events, downloads, reviews, FAQ, fee structure)
const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const cfgs = require('../utils/contentConfig');
const upload = require('../middleware/upload');
const { protect, teacherOnly } = require('../middleware/auth');

router.use(protect, teacherOnly);

const removeFile = (rel) => {
  if (rel) fs.unlink(path.join(__dirname, '..', rel), () => {});
};

const getCfg = (req, res, next) => {
  const c = cfgs[req.params.res];
  if (!c) return res.status(404).json({ message: 'Unknown content type' });
  req.cfg = c;
  next();
};

const build = (cfg, body) => {
  const d = {};
  cfg.fields.forEach((f) => {
    if (body[f] === undefined) return;
    d[f] = (cfg.bools || []).includes(f) ? body[f] === true || body[f] === 'true' : body[f];
  });
  return d;
};

router.get('/:res', getCfg, async (req, res, next) => {
  try {
    res.json(await req.cfg.Model.find().sort(req.cfg.sort));
  } catch (e) {
    next(e);
  }
});

router.post('/:res', getCfg, upload.single('file'), async (req, res, next) => {
  const cfg = req.cfg;
  try {
    const data = build(cfg, req.body);
    if (req.file && cfg.file) {
      data[cfg.file] = 'uploads/' + req.file.filename;
      if (cfg.fileName) data[cfg.fileName] = req.file.originalname;
    }
    const doc = await cfg.Model.create(data);
    if (req.file && !cfg.file) removeFile('uploads/' + req.file.filename);
    res.status(201).json(doc);
  } catch (e) {
    if (req.file) removeFile('uploads/' + req.file.filename);
    next(e);
  }
});

router.put('/:res/:id', getCfg, upload.single('file'), async (req, res, next) => {
  const cfg = req.cfg;
  try {
    const doc = await cfg.Model.findById(req.params.id);
    if (!doc) {
      if (req.file) removeFile('uploads/' + req.file.filename);
      return res.status(404).json({ message: 'Item not found' });
    }
    Object.assign(doc, build(cfg, req.body));
    let oldFile = null;
    if (req.file && cfg.file) {
      oldFile = doc[cfg.file];
      doc[cfg.file] = 'uploads/' + req.file.filename;
      if (cfg.fileName) doc[cfg.fileName] = req.file.originalname;
    }
    await doc.save();
    removeFile(oldFile);
    if (req.file && !cfg.file) removeFile('uploads/' + req.file.filename);
    res.json(doc);
  } catch (e) {
    if (req.file) removeFile('uploads/' + req.file.filename);
    next(e);
  }
});

router.delete('/:res/:id', getCfg, async (req, res, next) => {
  try {
    const doc = await req.cfg.Model.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Item not found' });
    if (req.cfg.file) removeFile(doc[req.cfg.file]);
    res.json({ message: 'Deleted' });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
