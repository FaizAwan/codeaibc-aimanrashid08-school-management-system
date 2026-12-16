// Every module is described once here: fields, seed data and behaviour flags.
// immutable: true  -> records can never be deleted, only Cancelled with a reason.
// readonly:  true  -> audit-style screens, written automatically by data.js.
const F = (key, label, type, opts) => ({ key, label, type: type || 'text', opts: opts || {} });
const rows = (mod, arrs) => arrs.map(a => {
  const o = {};
  mod.fields.forEach((f, i) => o[f.key] = a[i]);
  return o;
});

const MODULES = [
  // ---- People ----
  { id: 'students', name: 'Students', group: 'People', fields: [
    F('name', 'Name'), F('class', 'Class', 'select', { options: ['Grade 5 - A', 'Grade 5 - B', 'Grade 6 - A', 'Grade 7 - A', 'Grade 8 - B'] }),
    F('roll', 'Roll no', 'number'), F('guardian', 'Guardian'), F('email', 'Email', 'email'), F('phone', 'Phone'),
    F('status', 'Status', 'select', { options: ['Active', 'Inactive'] }) ] },
  { id: 'parents', name: 'Parents', group: 'People', fields: [
    F('name', 'Name'), F('relation', 'Relation', 'select', { options: ['Father', 'Mother', 'Guardian'] }),
    F('student', 'Student'), F('phone', 'Phone'), F('email', 'Email', 'email') ] },
  { id: 'admissions', name: 'Admissions', group: 'People', fields: [
    F('applicant', 'Applicant'), F('class', 'Class'), F('date', 'Applied on', 'date'),
    F('status', 'Status', 'select', { options: ['Pending', 'Approved', 'Rejected'] }) ] },
  // ---- Academics ----
  { id: 'classes', name: 'Classes and sections', group: 'Academics', fields: [
    F('name', 'Class / section'), F('teacher', 'Class teacher'), F('room', 'Room') ] },
  { id: 'subjects', name: 'Subjects', group: 'Academics', fields: [
    F('name', 'Subject'), F('class', 'Class'), F('teacher', 'Teacher') ] },
  { id: 'teachers', name: 'Teachers', group: 'Academics', fields: [
    F('name', 'Name'), F('subject', 'Subject'), F('phone', 'Phone'), F('email', 'Email', 'email') ] },
  { id: 'timetable', name: 'Timetable', group: 'Academics', fields: [
    F('day', 'Day', 'select', { options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }),
    F('class', 'Class'), F('period', 'Period', 'select', { options: ['1', '2', '3', '4', '5', '6'] }),
    F('subject', 'Subject'), F('teacher', 'Teacher') ] },
  // ---- Attendance and homework ----
  { id: 'attendance', name: 'Student attendance', group: 'Attendance and homework', fields: [
    F('student', 'Student'), F('class', 'Class'), F('date', 'Date', 'date'),
    F('status', 'Status', 'select', { options: ['Present', 'Absent', 'Leave'] }) ] },
  { id: 'staffAttendance', name: 'Staff attendance', group: 'Attendance and homework', fields: [
    F('teacher', 'Teacher'), F('date', 'Date', 'date'),
    F('status', 'Status', 'select', { options: ['Present', 'Absent', 'Leave'] }) ] },
  { id: 'homework', name: 'Homework', group: 'Attendance and homework', fields: [
    F('class', 'Class'), F('subject', 'Subject'), F('dueDate', 'Due date', 'date'), F('details', 'Details', 'textarea') ] },
  // ---- Exams and results ----
  { id: 'exams', name: 'Exams', group: 'Exams and results', fields: [
    F('name', 'Exam'), F('class', 'Class'), F('date', 'Date', 'date') ] },
  { id: 'marks', name: 'Marks and result cards', group: 'Exams and results', fields: [
    F('student', 'Student'), F('exam', 'Exam'), F('subject', 'Subject'),
    F('obtained', 'Marks obtained', 'number'), F('total', 'Total marks', 'number') ] },
  // ---- Fees ----
  { id: 'feeStructures', name: 'Fee structures', group: 'Fees', fields: [
    F('class', 'Class'), F('monthlyFee', 'Monthly fee', 'number'), F('admissionFee', 'Admission fee', 'number') ] },
  { id: 'challans', name: 'Fee challans', group: 'Fees', immutable: true, fields: [
    F('student', 'Student'), F('class', 'Class'), F('month', 'Month'),
    F('amount', 'Amount', 'number') ] },
  { id: 'payments', name: 'Fee payments', group: 'Fees', immutable: true, fields: [
    F('student', 'Student'), F('challan', 'Challan reference'), F('amount', 'Amount', 'number'),
    F('date', 'Date', 'date'), F('method', 'Method', 'select', { options: ['Cash', 'Bank transfer', 'Card'] }) ] },
  { id: 'scholarships', name: 'Scholarships and discounts', group: 'Fees', fields: [
    F('student', 'Student'), F('type', 'Type', 'select', { options: ['Merit', 'Need based', 'Sibling discount'] }),
    F('percent', 'Discount percent', 'number') ] },
  // ---- School operations ----
  { id: 'library', name: 'Library books', group: 'Operations', fields: [
    F('title', 'Title'), F('author', 'Author'), F('isbn', 'ISBN'), F('issuedTo', 'Issued to') ] },
  { id: 'transport', name: 'Transport routes', group: 'Operations', fields: [
    F('route', 'Route'), F('driver', 'Driver'), F('vehicle', 'Vehicle'), F('capacity', 'Capacity', 'number') ] },
  { id: 'hostel', name: 'Hostel', group: 'Operations', fields: [
    F('room', 'Room'), F('capacity', 'Capacity', 'number'), F('occupants', 'Occupants', 'number') ] },
  { id: 'certificates', name: 'Certificates', group: 'Operations', fields: [
    F('student', 'Student'), F('type', 'Type', 'select', { options: ['Character', 'Leaving', 'Bonafide'] }),
    F('date', 'Date', 'date') ] },
  { id: 'notices', name: 'Events and notices', group: 'Operations', fields: [
    F('title', 'Title'), F('date', 'Date', 'date'),
    F('audience', 'Audience', 'select', { options: ['All', 'Teachers', 'Parents', 'Students'] }),
    F('details', 'Details', 'textarea') ] },
  // ---- Administration ----
  { id: 'users', name: 'Users and roles', group: 'Administration', fields: [
    F('name', 'Name'), F('email', 'Email', 'email'),
    F('role', 'Role', 'select', { options: ['Admin', 'Teacher', 'Accountant', 'Librarian', 'Parent'] }) ] },
  { id: 'branches', name: 'Branches', group: 'Administration', fields: [
    F('name', 'Branch'), F('city', 'City'), F('phone', 'Phone') ] },
  { id: 'settings', name: 'Settings', group: 'Administration', fields: [
    F('setting', 'Setting'), F('value', 'Value') ] },
  { id: 'expenses', name: 'Expenses', group: 'Administration', immutable: true, fields: [
    F('title', 'Expense'), F('category', 'Category', 'select', { options: ['Utilities', 'Salaries', 'Maintenance', 'Supplies'] }),
    F('amount', 'Amount', 'number'), F('date', 'Date', 'date') ] },
  { id: 'payroll', name: 'Payroll', group: 'Administration', immutable: true, fields: [
    F('teacher', 'Teacher'), F('month', 'Month'), F('basic', 'Basic salary', 'number'),
    F('allowance', 'Allowance', 'number'), F('deduction', 'Deduction', 'number') ] },
  { id: 'notifications', name: 'Notifications', group: 'Administration', fields: [
    F('title', 'Title'), F('message', 'Message'), F('date', 'Date', 'date') ] },
  { id: 'contactMessages', name: 'Contact messages', group: 'Administration', fields: [
    F('name', 'From'), F('email', 'Email', 'email'), F('date', 'Date', 'date'), F('message', 'Message', 'textarea') ] },
  { id: 'audit', name: 'Audit log', group: 'Administration', readonly: true, fields: [
    F('at', 'Time'), F('action', 'Action'), F('module', 'Module'), F('recordId', 'Record'), F('details', 'Details') ] },
  // ---- SaaS (super admin) ----
  { id: 'tenants', name: 'Tenants', group: 'SaaS platform', fields: [
    F('name', 'School / tenant'), F('plan', 'Plan'), F('status', 'Status', 'select', { options: ['Active', 'Trial', 'Suspended'] }) ] },
  { id: 'plans', name: 'Plans', group: 'SaaS platform', fields: [
    F('name', 'Plan'), F('price', 'Price (PKR / month)', 'number'),
    F('billing', 'Billing', 'select', { options: ['Monthly', 'Yearly'] }), F('features', 'Features', 'textarea') ] },
  { id: 'subscriptions', name: 'Subscriptions', group: 'SaaS platform', immutable: true, fields: [
    F('tenant', 'Tenant'), F('plan', 'Plan'), F('start', 'Start date', 'date'),
    F('status', 'Status', 'select', { options: ['Active', 'Expired'] }) ] },
  { id: 'subscriptionPayments', name: 'Subscription payments', group: 'SaaS platform', immutable: true, fields: [
    F('tenant', 'Tenant'), F('amount', 'Amount', 'number'), F('date', 'Date', 'date'),
    F('method', 'Method', 'select', { options: ['Bank transfer', 'Card'] }) ] }
];

// ---------- Realistic sample data (clearly demo content) ----------
const SEEDS = {
  students: [['Ayesha Khan', 'Grade 5 - A', 1, 'Imran Khan', 'ayesha.k@example.com', '0300-1112233', 'Active'],
             ['Bilal Ahmed', 'Grade 6 - A', 5, 'Sana Ahmed', 'bilal.a@example.com', '0301-2223344', 'Active'],
             ['Fatima Noor', 'Grade 7 - A', 9, 'Ali Noor', 'fatima.n@example.com', '0302-3334455', 'Active'],
             ['Hamza Tariq', 'Grade 8 - B', 14, 'Rida Tariq', 'hamza.t@example.com', '0303-4445566', 'Active']],
  parents: [['Imran Khan', 'Father', 'Ayesha Khan', '0300-1112233', 'imran.k@example.com'],
            ['Sana Ahmed', 'Mother', 'Bilal Ahmed', '0301-2223344', 'sana.a@example.com'],
            ['Ali Noor', 'Guardian', 'Fatima Noor', '0302-3334455', 'ali.n@example.com']],
  admissions: [['Zoya Malik', 'Grade 5 - A', '2025-11-03', 'Pending'],
               ['Usman Raza', 'Grade 6 - A', '2025-11-05', 'Approved'],
               ['Hina Shah', 'Grade 7 - A', '2025-11-08', 'Pending']],
  classes: [['Grade 5 - A', 'Nadia Farooq', 'Room 12'], ['Grade 6 - A', 'Kashif Ali', 'Room 15'],
            ['Grade 7 - A', 'Nadia Farooq', 'Room 18'], ['Grade 8 - B', 'Sadia Yousaf', 'Room 21']],
  subjects: [['Mathematics', 'Grade 6 - A', 'Kashif Ali'], ['English', 'Grade 6 - A', 'Sadia Yousaf'],
             ['Science', 'Grade 7 - A', 'Nadia Farooq'], ['Urdu', 'Grade 5 - A', 'Sadia Yousaf']],
  teachers: [['Nadia Farooq', 'Science', '0311-5556677', 'nadia.f@example.com'],
             ['Kashif Ali', 'Mathematics', '0312-6667788', 'kashif.a@example.com'],
             ['Sadia Yousaf', 'English', '0313-7778899', 'sadia.y@example.com']],
  timetable: [['Monday', 'Grade 6 - A', '1', 'Mathematics', 'Kashif Ali'],
              ['Monday', 'Grade 6 - A', '2', 'English', 'Sadia Yousaf'],
              ['Tuesday', 'Grade 7 - A', '1', 'Science', 'Nadia Farooq']],
  attendance: [['Ayesha Khan', 'Grade 5 - A', '2025-11-10', 'Present'],
               ['Bilal Ahmed', 'Grade 6 - A', '2025-11-10', 'Present'],
               ['Fatima Noor', 'Grade 7 - A', '2025-11-10', 'Absent'],
               ['Hamza Tariq', 'Grade 8 - B', '2025-11-10', 'Leave']],
  staffAttendance: [['Nadia Farooq', '2025-11-10', 'Present'],
                    ['Kashif Ali', '2025-11-10', 'Present'],
                    ['Sadia Yousaf', '2025-11-10', 'Leave']],
  homework: [['Grade 6 - A', 'Mathematics', '2025-11-12', 'Complete exercises 4.1 to 4.3 in the workbook.'],
             ['Grade 5 - A', 'Urdu', '2025-11-11', 'Learn the poem "Hamd" for recitation.']],
  exams: [['Mid term 2025', 'Grade 6 - A', '2025-11-20'], ['Mid term 2025', 'Grade 7 - A', '2025-11-22']],
  marks: [['Bilal Ahmed', 'Mid term 2025', 'Mathematics', 82, 100],
          ['Bilal Ahmed', 'Mid term 2025', 'English', 74, 100],
          ['Fatima Noor', 'Mid term 2025', 'Science', 91, 100]],
  feeStructures: [['Grade 5 - A', 3500, 8000], ['Grade 6 - A', 4000, 9000],
                  ['Grade 7 - A', 4500, 9500], ['Grade 8 - B', 5000, 10000]],
  challans: [['Ayesha Khan', 'Grade 5 - A', 'November 2025', 3500],
             ['Bilal Ahmed', 'Grade 6 - A', 'November 2025', 4000],
             ['Fatima Noor', 'Grade 7 - A', 'November 2025', 4500]],
  payments: [['Ayesha Khan', 'Challan 1', 3500, '2025-11-09', 'Cash'],
             ['Bilal Ahmed', 'Challan 2', 2000, '2025-11-10', 'Bank transfer']],
  scholarships: [['Fatima Noor', 'Merit', 25], ['Hamza Tariq', 'Sibling discount', 10]],
  library: [['Matilda', 'Roald Dahl', '978-0142410370', 'Ayesha Khan'],
            ['A Brief History of Time', 'Stephen Hawking', '978-0553380163', ''],
            ['Malgudi Days', 'R.K. Narayan', '978-8185986293', 'Bilal Ahmed']],
  transport: [['Route 1 - Main Boulevard', 'Rashid Mehmood', 'LEB-4521', 30],
              ['Route 2 - Canal Road', 'Pervez Iqbal', 'LEB-7788', 26]],
  hostel: [['A-101', 4, 3], ['A-102', 4, 2], ['B-201', 2, 2]],
  certificates: [['Bilal Ahmed', 'Bonafide', '2025-11-04'], ['Fatima Noor', 'Character', '2025-11-06']],
  notices: [['Winter sports gala', '2025-12-05', 'All', 'Inter-house cricket and athletics. Parents are invited.'],
            ['Parent teacher meeting', '2025-11-15', 'Parents', 'Report cards will be handed over in the hall from 9 am.']],
  users: [['Amara Sheikh', 'amara.s@example.com', 'Admin'], ['Nadia Farooq', 'nadia.f@example.com', 'Teacher'],
          ['Tariq Javed', 'tariq.j@example.com', 'Accountant']],
  branches: [['Main campus', 'Lahore', '042-111222333'], ['North campus', 'Islamabad', '051-222333444']],
  settings: [['School name', 'Demo Public School'], ['Session', '2025-2026'], ['Currency', 'PKR']],
  expenses: [['Electricity bill', 'Utilities', 85000, '2025-11-05'], ['Lab supplies', 'Supplies', 32000, '2025-11-07']],
  payroll: [['Nadia Farooq', 'November 2025', 85000, 10000, 5000],
            ['Kashif Ali', 'November 2025', 90000, 10000, 5000]],
  notifications: [['Fee reminder', 'November challans are due on the 10th.', '2025-11-08']],
  contactMessages: [['Jawad Aslam', 'jawad.a@example.com', '2025-11-06', 'Please share the admission form for Grade 3.']],
  tenants: [['Demo Public School', 'Growth', 'Active'], ['Green Valley School', 'Starter', 'Trial']],
  plans: [['Starter', 3000, 'Monthly', 'Up to 200 students, 1 branch, email support.'],
          ['Growth', 6000, 'Monthly', 'Up to 800 students, 3 branches, priority support.'],
          ['Campus', 12000, 'Yearly', 'Unlimited students, unlimited branches, onboarding session.']],
  subscriptions: [['Demo Public School', 'Growth', '2025-09-01', 'Active'],
                  ['Green Valley School', 'Starter', '2025-11-01', 'Active']],
  subscriptionPayments: [['Demo Public School', 6000, '2025-11-01', 'Bank transfer']]
};

const MODULE_MAP = {};
MODULES.forEach(m => { MODULE_MAP[m.id] = m; });

// Seed each module once, only if the module has no data yet.
MODULES.forEach(m => {
  if (m.readonly) return;
  if (!Array.isArray(store[m.id])) {
    store[m.id] = rows(m, SEEDS[m.id] || []).map(r => Object.assign({ id: uid(), createdAt: new Date().toISOString() }, r));
  }
});
persist();