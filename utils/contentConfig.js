// One place that describes every website-content type.
// Used by the teacher CRUD route (routes/content.js) and the public read route (routes/public.js)
const C = require('../models/Content');

module.exports = {
  news: { Model: C.News, fields: ['title', 'body', 'date', 'important'], bools: ['important'], sort: { date: -1, createdAt: -1 } },
  gallery: { Model: C.Gallery, fields: ['title', 'category'], file: 'image', sort: { createdAt: -1 } },
  faculty: { Model: C.Faculty, fields: ['name', 'subject', 'qualification', 'experience'], file: 'photo', sort: { createdAt: 1 } },
  toppers: { Model: C.Topper, fields: ['name', 'className', 'exam', 'percentage', 'year'], file: 'photo', sort: { year: -1, percentage: -1 } },
  events: { Model: C.Event, fields: ['title', 'date', 'place', 'description'], sort: { date: 1 } },
  downloads: { Model: C.Download, fields: ['title', 'category'], file: 'file', fileName: 'fileName', sort: { createdAt: -1 } },
  testimonials: {
    Model: C.Testimonial,
    fields: ['name', 'role', 'text', 'approved'],
    bools: ['approved'],
    publicFilter: { approved: true },
    sort: { createdAt: -1 },
  },
  faqs: { Model: C.Faq, fields: ['question', 'answer', 'order'], sort: { order: 1, createdAt: 1 } },
  'fee-structure': { Model: C.FeeStructure, fields: ['className', 'monthlyFee', 'admissionFee', 'note'], sort: { className: 1 } },
};
