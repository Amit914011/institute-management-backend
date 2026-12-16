const router = require('express').Router();
const Settings = require('../models/Settings');
const { protect, teacherOnly } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.use(protect);

router.get(
  '/',
  ah(async (req, res) => {
    res.json(await Settings.getMain());
  })
);

router.put(
  '/',
  teacherOnly,
  ah(async (req, res) => {
    const s = await Settings.getMain();
    ['instituteName', 'address', 'phone', 'upiId', 'payeeName'].forEach((f) => {
      if (req.body[f] !== undefined) s[f] = req.body[f];
    });
    await s.save();
    res.json(s);
  })
);

module.exports = router;
