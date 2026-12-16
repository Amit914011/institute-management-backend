// Public routes - no login needed (website pages)
const router = require('express').Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Result = require('../models/Result');
const Fee = require('../models/Fee');
const Message = require('../models/Message');
const Admission = require('../models/Admission');
const Settings = require('../models/Settings');
const { Testimonial } = require('../models/Content');
const cfgs = require('../utils/contentConfig');
const limit = require('../middleware/rateLimit');
const ah = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const HOUR = 60 * 60 * 1000;

function lastMonths(n) {
  const out = [];
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - (n - 1));
  for (let i = 0; i < n; i++) {
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}

// A student is "verified" when Roll No + last 4 digits of the registered phone match.
async function verifiedStudent(rollNo, last4) {
  rollNo = String(rollNo || '').trim();
  last4 = String(last4 || '').trim();
  if (!rollNo || !/^\d{4}$/.test(last4)) return { error: 400 };
  const s = await User.findOne({ role: 'student', rollNo: new RegExp('^' + escapeRegex(rollNo) + '$', 'i') });
  const digits = s ? String(s.phone || '').replace(/\D/g, '') : '';
  if (!s || digits.length < 4 || digits.slice(-4) !== last4) return { error: 403 };
  return { student: s };
}
const errText = {
  400: 'Please enter the Roll No and the last 4 digits of the registered phone number',
  403: 'The Roll No or the last 4 digits of the phone number are incorrect. If no phone number is registered for the student, please contact the school.',
};

router.get(
  '/info',
  ah(async (req, res) => {
    const [s, studentCount, courseCount] = await Promise.all([
      Settings.getMain(),
      User.countDocuments({ role: 'student' }),
      Course.countDocuments(),
    ]);
    // upiId is intentionally not exposed here
    res.json({ instituteName: s.instituteName, address: s.address, phone: s.phone, studentCount, courseCount });
  })
);

router.get('/courses', ah(async (req, res) => res.json(await Course.find().sort({ createdAt: 1 }))));

// news, gallery, faculty, toppers, events, downloads, testimonials, faqs, fee-structure
router.get(
  '/content/:res',
  ah(async (req, res) => {
    const c = cfgs[req.params.res];
    if (!c) return res.status(404).json({ message: 'Not found' });
    res.json(await c.Model.find(c.publicFilter || {}).sort(c.sort));
  })
);

// Result search: Roll No + last 4 digits of registered phone
router.get(
  '/result',
  limit('verify', 20, 10 * 60 * 1000),
  ah(async (req, res) => {
    const { student, error } = await verifiedStudent(req.query.rollNo, req.query.last4);
    if (error) return res.status(error).json({ message: errText[error] });
    const results = await Result.find({ student: student._id }).sort({ createdAt: -1 });
    res.json({ student: { name: student.name, rollNo: student.rollNo, className: student.className }, results });
  })
);

// Fee status (last 6 months): Roll No + last 4 digits of registered phone
router.get(
  '/fee-status',
  limit('verify', 20, 10 * 60 * 1000),
  ah(async (req, res) => {
    const { student, error } = await verifiedStudent(req.query.rollNo, req.query.last4);
    if (error) return res.status(error).json({ message: errText[error] });
    const fees = await Fee.find({ student: student._id });
    const months = lastMonths(6).map((m) => {
      const list = fees.filter((f) => f.month === m);
      const f = list.find((x) => x.status === 'approved') || list.find((x) => x.status === 'pending') || list.find((x) => x.status === 'rejected');
      return { month: m, status: f ? f.status : 'due', amount: f ? f.amount : student.monthlyFee, receiptNo: f && f.status === 'approved' ? f.receiptNo : '' };
    });
    res.json({ student: { name: student.name, rollNo: student.rollNo, className: student.className }, months });
  })
);

router.post(
  '/contact',
  limit('form', 10, HOUR),
  ah(async (req, res) => {
    const { name, phone, email, subject, message } = req.body;
    if (!name || !String(name).trim() || !message || !String(message).trim()) {
      return res.status(400).json({ message: 'Name and message are required' });
    }
    if (!phone && !email) return res.status(400).json({ message: 'Please provide a phone number or an email' });
    await Message.create({ name, phone, email, subject, message });
    res.status(201).json({ message: 'Your message has been received. We will contact you soon.' });
  })
);

router.post(
  '/admission',
  limit('form', 10, HOUR),
  ah(async (req, res) => {
    const b = req.body;
    if (!b.studentName || !b.parentName || !b.phone || !b.appliedClass) {
      return res.status(400).json({ message: 'Student name, parent name, phone and class are required' });
    }
    if (String(b.phone).replace(/\D/g, '').length < 10) return res.status(400).json({ message: 'Please enter a valid phone number (10 digits)' });
    await Admission.create({
      studentName: b.studentName,
      parentName: b.parentName,
      phone: b.phone,
      email: b.email,
      appliedClass: b.appliedClass,
      dob: b.dob,
      gender: b.gender,
      previousSchool: b.previousSchool,
      address: b.address,
      message: b.message,
    });
    res.status(201).json({ message: 'Your admission request has been submitted. The school will contact you soon.' });
  })
);

// Parents can submit a review; it appears on the site only after the teacher approves it
router.post(
  '/testimonial',
  limit('form', 10, HOUR),
  ah(async (req, res) => {
    const { name, role, text } = req.body;
    if (!name || !text) return res.status(400).json({ message: 'Name and review are required' });
    await Testimonial.create({ name, role, text: String(text).slice(0, 600), approved: false });
    res.status(201).json({ message: 'Thank you! Your review will appear on the website after the teacher approves it.' });
  })
);

module.exports = router;
