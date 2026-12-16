// Small website-content models (managed by the teacher, shown on the public site)
const mongoose = require('mongoose');

const make = (name, def) => mongoose.model(name, new mongoose.Schema(def, { timestamps: true }));
const str = { type: String, trim: true, default: '' };
const req = { type: String, trim: true, required: true };

module.exports = {
  News: make('News', { title: req, body: str, date: str, important: { type: Boolean, default: false } }),
  Gallery: make('Gallery', { title: req, category: { ...str, default: 'General' }, image: { type: String, required: true } }),
  Faculty: make('Faculty', { name: req, subject: str, qualification: str, experience: str, photo: str }),
  Topper: make('Topper', { name: req, className: str, exam: str, percentage: { type: Number }, year: str, photo: str }),
  Event: make('Event', { title: req, date: req, place: str, description: str }),
  Download: make('Download', { title: req, category: { ...str, default: 'General' }, file: { type: String, required: true }, fileName: str }),
  Testimonial: make('Testimonial', { name: req, role: str, text: req, approved: { type: Boolean, default: false } }),
  Faq: make('Faq', { question: req, answer: req, order: { type: Number, default: 0 } }),
  FeeStructure: make('FeeStructure', { className: req, monthlyFee: { type: Number }, admissionFee: { type: Number }, note: str }),
};
