const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const secret = require('../config/jwt');
const { protect } = require('../middleware/auth');
const ah = require('../utils/asyncHandler');

router.post(
  '/login',
  ah(async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Username and password required' });
    const user = await User.findOne({ username: String(username).trim().toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Wrong username or password' });
    }
    const token = jwt.sign({ id: user._id }, secret, { expiresIn: '7d' });
    res.json({ token, user });
  })
);

router.get('/me', protect, (req, res) => res.json({ user: req.user }));

router.put(
  '/change-password',
  protect,
  ah(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ message: 'All fields are required' });
    if (newPassword.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });
    const ok = await req.user.comparePassword(currentPassword);
    if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });
    req.user.password = newPassword;
    await req.user.save();
    res.json({ message: 'Password changed successfully' });
  })
);

module.exports = router;
