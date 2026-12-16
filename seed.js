require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Exam = require('./models/Exam');
const Result = require('./models/Result');
const Attendance = require('./models/Attendance');
const Fee = require('./models/Fee');
const Note = require('./models/Note');
const Settings = require('./models/Settings');
const Course = require('./models/Course');
const Message = require('./models/Message');
const Admission = require('./models/Admission');
const C = require('./models/Content');
const fs = require('fs');
const path = require('path');

// placeholder images/files so the demo gallery & downloads work without uploading anything
const UP = path.join(__dirname, 'uploads');
const svg = (emoji, bg, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><rect width="640" height="420" fill="${bg}"/><text x="320" y="190" font-size="130" text-anchor="middle" dominant-baseline="middle">${emoji}</text><text x="320" y="350" font-size="30" font-family="sans-serif" font-weight="bold" fill="#ffffff" text-anchor="middle">${label}</text></svg>`;

const p = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};
const monthKey = (offset) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}`;
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/institute_demo');
  console.log('Connected. Clearing old demo data...');
  await Promise.all([
    User.deleteMany({}),
    Exam.deleteMany({}),
    Result.deleteMany({}),
    Attendance.deleteMany({}),
    Fee.deleteMany({}),
    Note.deleteMany({}),
    Settings.deleteMany({}),
    Course.deleteMany({}),
    Message.deleteMany({}),
    Admission.deleteMany({}),
    ...Object.values(C).map((M) => M.deleteMany({})),
  ]);
  fs.mkdirSync(UP, { recursive: true });

  await Course.insertMany([
    { icon: '🧮', title: 'Mathematics', classes: 'Class 6 - 10', duration: '1 Year', fee: 800, description: 'Concept-based maths with weekly practice tests and doubt classes.' },
    { icon: '🔬', title: 'Science', classes: 'Class 6 - 10', duration: '1 Year', fee: 800, description: 'Physics, Chemistry and Biology with experiments and diagrams.' },
    { icon: '📖', title: 'English Speaking & Grammar', classes: 'Class 5 - 12', duration: '6 Months', fee: 600, description: 'Spoken English, grammar, writing skills and confidence building.' },
    { icon: '💻', title: 'Basic Computer', classes: 'Class 6 - 12', duration: '3 Months', fee: 500, description: 'MS Office, internet basics and typing practice.' },
    { icon: '🎯', title: 'Board Exam Preparation', classes: 'Class 10 & 12', duration: '1 Year', fee: 1200, description: 'Full syllabus revision, previous year papers and mock tests.' },
    { icon: '🎨', title: 'Drawing & Art', classes: 'Class 1 - 8', duration: '6 Months', fee: 400, description: 'Drawing, colouring and creative craft for young students.' },
  ]);

  await Message.create({ name: 'Suresh Kumar', phone: '9899999999', subject: 'Admission enquiry', message: 'What is the admission process for Class 9? What will the fees be?' });

  await Settings.create({
    key: 'main',
    instituteName: 'Sunrise Public School',
    address: 'Main Road, Lucknow, Uttar Pradesh',
    phone: '9876543210',
    upiId: 'sunriseschool@upi',
    payeeName: 'Sunrise Public School',
  });

  await User.create({ role: 'teacher', name: 'Rakesh Sharma', username: 'teacher', password: 'teacher123', phone: '9876500000' });

  const studentData = [
    ['Aarav Singh', 'STU001', '10-A', 'Mahesh Singh', '9811111111', 1500],
    ['Ananya Verma', 'STU002', '10-A', 'Sunil Verma', '9822222222', 1500],
    ['Rohan Gupta', 'STU003', '10-A', 'Anil Gupta', '9833333333', 1500],
    ['Priya Yadav', 'STU004', '9-B', 'Ramesh Yadav', '9844444444', 1200],
    ['Kabir Khan', 'STU005', '9-B', 'Imran Khan', '9855555555', 1200],
    ['Sneha Mishra', 'STU006', '9-B', 'Vikas Mishra', '9866666666', 1200],
  ];
  const students = [];
  for (const [name, rollNo, className, parentName, phone, monthlyFee] of studentData) {
    students.push(
      await User.create({
        role: 'student',
        name,
        rollNo,
        className,
        parentName,
        phone,
        monthlyFee,
        username: rollNo.toLowerCase(),
        password: 'student123',
        address: 'Lucknow, UP',
      })
    );
  }

  // Exams
  const exams = [
    ['Unit Test 3', 'Mathematics', 'All', 3, '10:00 AM', 50],
    ['Unit Test 3', 'Science', 'All', 5, '10:00 AM', 50],
    ['Unit Test 3', 'English', '10-A', 7, '09:30 AM', 50],
    ['Unit Test 3', 'Hindi', '9-B', 8, '09:30 AM', 50],
    ['Half Yearly', 'Social Science', 'All', 14, '10:00 AM', 80],
    ['Half Yearly', 'Mathematics', 'All', 17, '10:00 AM', 80],
  ];
  for (const [title, subject, className, inDays, time, totalMarks] of exams) {
    await Exam.create({ title, subject, className, date: fmt(addDays(inDays)), time, totalMarks, description: 'Bring admit card and stationery.' });
  }

  // Results
  const subjects = ['Mathematics', 'Science', 'English'];
  const marks = [
    [44, 41, 39],
    [47, 45, 48],
    [32, 28, 35],
    [40, 43, 38],
    [36, 30, 41],
    [45, 46, 44],
  ];
  for (let i = 0; i < students.length; i++) {
    for (let j = 0; j < subjects.length; j++) {
      await Result.create({
        student: students[i]._id,
        examName: 'Unit Test 2',
        subject: subjects[j],
        obtainedMarks: marks[i][j],
        totalMarks: 50,
        remarks: marks[i][j] >= 40 ? 'Very good' : 'Needs improvement',
      });
    }
  }

  // Attendance for last 12 days (skip Sundays)
  for (let back = 12; back >= 0; back--) {
    const d = addDays(-back);
    if (d.getDay() === 0) continue;
    for (let i = 0; i < students.length; i++) {
      const r = (back * 7 + i * 3) % 11;
      const status = r === 0 ? 'absent' : r === 5 ? 'leave' : 'present';
      await Attendance.create({ date: fmt(d), student: students[i]._id, status });
    }
  }

  // Notes
  const notes = [
    ['Algebra Formula Sheet', 'Mathematics', '10-A', 'Important identities and formulas for chapter 4. Revise before Unit Test 3.'],
    ['Science Chapter 6 Summary', 'Science', 'All', 'Short notes on Life Processes. Draw labelled diagrams for practice.'],
    ['English Letter Writing Format', 'English', 'All', 'Formal and informal letter formats with two examples each.'],
    ['Hindi Grammar Notes', 'Hindi', '9-B', 'Sandhi, Samas and idioms - all in one place.'],
  ];
  for (const [title, subject, className, content] of notes) {
    await Note.create({ title, subject, className, content });
  }

  // Fees: approved for previous 2 months (STU001, STU002), pending for current month (STU001) - no screenshot in seed
  let rc = 1;
  const rcpt = () => 'RCPT-' + String(rc++).padStart(4, '0');
  for (const idx of [0, 1, 3]) {
    for (const off of [-2, -1]) {
      await Fee.create({
        student: students[idx]._id,
        month: monthKey(off),
        amount: students[idx].monthlyFee,
        payerName: students[idx].parentName,
        payerPhone: students[idx].phone,
        transactionId: 'UPI' + (400000 + rc * 137),
        mode: off === -2 ? 'cash' : 'online',
        status: 'approved',
        receiptNo: rcpt(),
        approvedAt: new Date(),
      });
    }
  }
  await Fee.create({
    student: students[2]._id,
    month: monthKey(0),
    amount: students[2].monthlyFee,
    payerName: students[2].parentName,
    payerPhone: students[2].phone,
    transactionId: 'UPI998877665544',
    note: 'Paid via PhonePe',
    status: 'pending',
  });

  // ---------- Website content ----------
  const dateStr = (n) => fmt(addDays(n));
  await C.News.insertMany([
    { title: 'Admissions Open for 2027-28', date: dateStr(-1), important: true, body: 'Admissions are open from Nursery to Class 10. Fill in the form online or collect it from the school office.' },
    { title: 'Winter Vacation Notice', date: dateStr(-3), important: false, body: 'The school will remain closed from 25 December to 5 January and will reopen on 6 January.' },
    { title: 'Parent-Teacher Meeting', date: dateStr(-6), important: false, body: 'The PTM will be held this Saturday at 10 AM. All parents are requested to attend.' },
    { title: 'Annual Sports Day Results', date: dateStr(-10), important: false, body: 'Blue House won the overall trophy at Sports Day. Congratulations to all the winners!' },
  ]);

  const gal = [
    ['Annual Function', 'Events', '🎭', '#1e4fa3'],
    ['Sports Day', 'Sports', '🏃', '#1f9d57'],
    ['Science Exhibition', 'Academics', '🔬', '#7b4bb7'],
    ['Independence Day', 'Events', '🇮🇳', '#e07b00'],
    ['Art Competition', 'Activities', '🎨', '#d64545'],
    ['Class Picnic', 'Activities', '🚌', '#0f8aa5'],
  ];
  const galDocs = [];
  gal.forEach(([title, category, emoji, bg], i) => {
    const name = `seed-gallery-${i + 1}.svg`;
    fs.writeFileSync(path.join(UP, name), svg(emoji, bg, title));
    galDocs.push({ title, category, image: 'uploads/' + name });
  });
  await C.Gallery.insertMany(galDocs);

  await C.Faculty.insertMany([
    { name: 'Rakesh Sharma', subject: 'Mathematics (Principal)', qualification: 'M.Sc., B.Ed.', experience: '15 years' },
    { name: 'Sunita Verma', subject: 'Science', qualification: 'M.Sc., B.Ed.', experience: '10 years' },
    { name: 'Amit Tiwari', subject: 'English', qualification: 'M.A., B.Ed.', experience: '8 years' },
    { name: 'Neha Srivastava', subject: 'Hindi & Sanskrit', qualification: 'M.A., B.Ed.', experience: '9 years' },
    { name: 'Pankaj Mishra', subject: 'Computer Science', qualification: 'MCA', experience: '6 years' },
    { name: 'Kavita Singh', subject: 'Art & Craft', qualification: 'BFA', experience: '5 years' },
  ]);

  await C.Topper.insertMany([
    { name: 'Ananya Verma', className: '10', exam: 'Board Exam', percentage: 96.4, year: '2026' },
    { name: 'Aarav Singh', className: '10', exam: 'Board Exam', percentage: 94.2, year: '2026' },
    { name: 'Riya Gupta', className: '12', exam: 'Board Exam', percentage: 93.8, year: '2026' },
    { name: 'Kabir Khan', className: '10', exam: 'Board Exam', percentage: 91.0, year: '2025' },
  ]);

  await C.Event.insertMany([
    { title: 'Parent-Teacher Meeting', date: dateStr(4), place: 'School Hall', description: 'For all classes.' },
    { title: 'Science Exhibition', date: dateStr(9), place: 'School Ground', description: 'Students will showcase their models.' },
    { title: 'Annual Function', date: dateStr(20), place: 'Main Auditorium', description: 'Cultural programmes and prize distribution.' },
    { title: 'Republic Day Celebration', date: `${new Date().getFullYear() + 1}-01-26`, place: 'School Ground', description: 'Flag hoisting and parade.' },
  ]);

  const dl = [
    ['Class 10 Syllabus', 'Syllabus', 'seed-syllabus-10.txt', 'Class 10 Syllabus (sample file)\n\nMaths, Science, English, Hindi, Social Science.'],
    ['Exam Time Table', 'Time Table', 'seed-timetable.txt', 'Exam Time Table (sample file)\n\nSee Exams section in the student panel for live dates.'],
    ['Admission Form (Offline)', 'Forms', 'seed-admission-form.txt', 'Admission Form (sample file)\n\nStudent name:\nParent name:\nClass:\nPhone:'],
  ];
  const dlDocs = dl.map(([title, category, name, body]) => {
    fs.writeFileSync(path.join(UP, name), body);
    return { title, category, file: 'uploads/' + name, fileName: name };
  });
  await C.Download.insertMany(dlDocs);

  await C.Testimonial.insertMany([
    { name: 'Mahesh Singh', role: 'Parent of Aarav, Class 10', text: 'The teachers work very hard. The online fee and result facility has made things so much easier.', approved: true },
    { name: 'Sunil Verma', role: 'Parent of Ananya, Class 10', text: 'My daughter has become much more confident. Both discipline and studies are excellent.', approved: true },
    { name: 'Imran Khan', role: 'Parent of Kabir, Class 9', text: 'We get regular updates on tests and attendance. Highly recommended!', approved: true },
    { name: 'Rita Devi', role: 'Parent', text: 'The admission process was easy. (This review is pending approval.)', approved: false },
  ]);

  await C.Faq.insertMany([
    { order: 1, question: 'How do I apply for admission?', answer: 'Fill in the form on the Admission page of the website or visit the school office. We will contact you within 2 days.' },
    { order: 2, question: 'How do I pay the fees?', answer: 'Log in as a student, open "Pay Fees", scan the QR code, make the payment and upload the screenshot. You will get the receipt once the teacher approves it.' },
    { order: 3, question: 'How do I check the result?', answer: 'On the Result page, enter the Roll No and the last 4 digits of the parent\'s registered phone number.' },
    { order: 4, question: 'What are the school timings?', answer: 'The school runs from 8:00 AM to 2:00 PM. The office is open from 9:00 AM to 4:00 PM.' },
    { order: 5, question: 'Is transport available?', answer: 'Yes, school buses run to most areas of the city. Please contact the office for details.' },
    { order: 6, question: 'What if I forget my password?', answer: 'Please contact the school office and a teacher will reset your password.' },
  ]);

  await C.FeeStructure.insertMany([
    { className: 'Nursery - UKG', monthlyFee: 700, admissionFee: 2000, note: 'Activity kit included' },
    { className: 'Class 1 - 5', monthlyFee: 900, admissionFee: 2500, note: '' },
    { className: 'Class 6 - 8', monthlyFee: 1200, admissionFee: 3000, note: 'Computer class included' },
    { className: 'Class 9 - 10', monthlyFee: 1500, admissionFee: 3500, note: 'Board exam preparation included' },
  ]);

  await Admission.create({
    studentName: 'Vivek Pandey', parentName: 'Rajesh Pandey', phone: '9877777777', appliedClass: 'Class 6', gender: 'Male',
    previousSchool: 'City Montessori', address: 'Gomti Nagar, Lucknow', message: 'Please share fee details.',
  });

  console.log('\nDemo data created!');
  console.log('Public Result / Fee Status demo: Roll No STU001 + phone last 4 digits 1111');
  console.log('Teacher login : teacher / teacher123');
  console.log('Student login : stu001 / student123  (stu002 ... stu006 also)');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
