const jwt = require('jsonwebtoken');
const User = require('../models/User');
const secret = require('../config/jwt');

exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please login first' });
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ message: 'Session expired, please login again' });
  }
};

exports.teacherOnly = (req, res, next) => {
  if (req.user && req.user.role === 'teacher') return next();
  res.status(403).json({ message: 'Teacher access only' });
};
