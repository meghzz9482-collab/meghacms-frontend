/* Declarative config for every resource page. Each one gets a searchable, paged table
   plus add/edit/delete forms generated from `fields`, gated by `perm` (mirrors the backend rules). */
const A = ['ADMIN'], AF = ['ADMIN', 'FACULTY'], ALL = ['ADMIN', 'FACULTY', 'STUDENT'];
const W = roles => ({ c: roles, u: roles, d: roles });
const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const t = (o, k) => (o && o[k] != null ? o[k] : '');
const stu = s => s ? (s.user ? s.user.fullName : '') : '';
const stuL = s => s.usn + ' – ' + stu(s);
const subL = s => s.code + ' – ' + s.name;
const dayIx = d => DAYS.indexOf(d);

/* summary cards shown above the tables on the student pages */
const Sum = {
  card: (l, v, sub, hl) => '<div class="stat' + (hl ? ' hl' : '') + '"><div class="l">' + UI.esc(l) + '</div><div class="v">' + UI.esc(v) + '</div>' + (sub ? '<div class="s">' + UI.esc(sub) + '</div>' : '') + '</div>',
  attendance(rows, me) {
    if (me.role !== 'STUDENT' || !rows.length) return '';
    const p = rows.filter(r => r.present).length, pct = Math.round(p * 100 / rows.length), by = {};
    rows.forEach(r => { const k = r.subject ? r.subject.name : '?'; by[k] = by[k] || [0, 0]; by[k][1]++; if (r.present) by[k][0]++; });
    const bars = Object.keys(by).sort().map(k => { const x = Math.round(by[k][0] * 100 / by[k][1]);
      return '<div class="bar-row"><span>' + UI.esc(k) + '</span><div class="bar"><i class="' + (x < 65 ? 'low' : x < 75 ? 'mid' : '') + '" style="width:' + x + '%"></i></div><b>' + x + '%</b></div>'; }).join('');
    return '<div class="grid g2" style="margin-bottom:14px">' + Sum.card('Overall attendance', pct + '%', p + ' present out of ' + rows.length + ' classes' + (pct < 75 ? ' – below 75%' : ''), pct < 75) +
      '<div class="card"><h3>By subject</h3>' + bars + '</div></div>';
  },
  results(rows, me) {
    if (me.role !== 'STUDENT' || !rows.length) return '';
    const m = rows.reduce((a, r) => a + Number(r.marks || 0), 0), x = rows.reduce((a, r) => a + Number((r.exam && r.exam.maxMarks) || 0), 0), pass = rows.filter(r => r.grade && r.grade !== 'F').length;
    return '<div class="grid g4" style="margin-bottom:14px">' + Sum.card('Average score', x ? Math.round(m * 100 / x) + '%' : '—', rows.length + ' results') + Sum.card('Passed', pass + ' / ' + rows.length, '') + '</div>';
  },
  fees(rows, me) {
    if (me.role !== 'STUDENT' || !rows.length) return '';
    const due = rows.filter(r => r.status !== 'PAID').reduce((a, r) => a + Number(r.amount || 0), 0), paid = rows.filter(r => r.status === 'PAID').reduce((a, r) => a + Number(r.amount || 0), 0);
    return '<div class="grid g4" style="margin-bottom:14px">' + Sum.card('Fees due', UI.money(due), rows.filter(r => r.status !== 'PAID').length + ' pending', due > 0) + Sum.card('Fees paid', UI.money(paid), '') + '</div>';
  }
};

const R = {
  departments: {
    title: 'Departments', single: 'department', path: '/departments', perm: W(A),
    cols: [{ l: 'Name', v: r => r.name }, { l: 'Code', v: r => r.code }],
    fields: [{ n: 'name', l: 'Name', t: 'text', req: 1 }, { n: 'code', l: 'Code', t: 'text', req: 1 }]
  },
  courses: {
    title: 'Courses', single: 'course', path: '/courses', perm: W(A), dept: r => r.department,
    cols: [{ l: 'Name', v: r => r.name }, { l: 'Code', v: r => r.code }, { l: 'Department', v: r => t(r.department, 'name') }, { l: 'Years', v: r => r.durationYears }],
    fields: [{ n: 'name', l: 'Name', t: 'text', req: 1 }, { n: 'code', l: 'Code', t: 'text', req: 1 }, { n: 'durationYears', l: 'Duration (years)', t: 'number' },
             { n: 'department', l: 'Department', t: 'ref', ref: '/departments', lab: d => d.name, req: 1 }]
  },
  sections: {
    title: 'Sections', single: 'section', path: '/sections', perm: W(A), dept: r => r.department,
    cols: [{ l: 'Section', v: r => r.name }, { l: 'Department', v: r => t(r.department, 'name') }, { l: 'Semester', v: r => r.semester }],
    fields: [{ n: 'name', l: 'Section name', t: 'text', req: 1 }, { n: 'semester', l: 'Semester', t: 'number' },
             { n: 'department', l: 'Department', t: 'ref', ref: '/departments', lab: d => d.name, req: 1 }]
  },
  subjects: {
    title: 'Subjects', single: 'subject', path: '/subjects', perm: W(A), dept: r => r.department,
    cols: [{ l: 'Code', v: r => r.code }, { l: 'Subject', v: r => r.name }, { l: 'Department', v: r => t(r.department, 'code') }, { l: 'Credits', v: r => r.credits }, { l: 'Sem', v: r => r.semester }],
    fields: [{ n: 'code', l: 'Code', t: 'text', req: 1 }, { n: 'name', l: 'Name', t: 'text', req: 1 }, { n: 'credits', l: 'Credits', t: 'number' }, { n: 'semester', l: 'Semester', t: 'number' },
             { n: 'department', l: 'Department', t: 'ref', ref: '/departments', lab: d => d.name, req: 1 }]
  },
  classrooms: {
    title: 'Classrooms', single: 'classroom', path: '/classrooms', perm: W(A),
    cols: [{ l: 'Room', v: r => r.roomNumber }, { l: 'Building', v: r => r.building }, { l: 'Capacity', v: r => r.capacity }],
    fields: [{ n: 'roomNumber', l: 'Room number', t: 'text', req: 1 }, { n: 'building', l: 'Building', t: 'text' }, { n: 'capacity', l: 'Capacity', t: 'number' }]
  },
  students: {
    title: 'Students', single: 'student', path: '/students', perm: { u: A }, dept: r => r.department,
    tools: [{ label: 'Add student', cls: 'primary', roles: A, run: 'addStudent' }, { label: 'Import from file', roles: A, run: 'importUsers' }],
    actions: [{ label: 'Delete', cls: 'danger', roles: A, quiet: 1, run: (r, done) => Pages.deleteAccount(r) }],
    fields: [{ n: 'usn', l: 'USN', t: 'text', req: 1 }, { n: 'department', l: 'Department', t: 'ref', ref: '/departments', lab: d => d.name, req: 1 },
             { n: 'section', l: 'Section', t: 'ref', ref: '/sections', lab: s => s.department.code + '-' + s.name }, { n: 'semester', l: 'Semester', t: 'number' }, { n: 'phone', l: 'Phone', t: 'text' }],
    sort: (a, b) => a.usn.localeCompare(b.usn),
    cols: [{ l: 'USN', v: r => r.usn }, { l: 'Name', v: r => stu(r) }, { l: 'Department', v: r => t(r.department, 'code') }, { l: 'Section', v: r => t(r.section, 'name') },
           { l: 'Sem', v: r => r.semester }, { l: 'Email', v: r => t(r.user, 'email') }, { l: 'Phone', v: r => r.phone }]
  },
  faculty: {
    title: 'Faculty', single: 'faculty member', path: '/faculty', perm: { u: A }, dept: r => r.department,
    tools: [{ label: 'Add faculty', cls: 'primary', roles: A, run: 'addFaculty' }, { label: 'Import from file', roles: A, run: 'importUsers' }],
    actions: [{ label: 'Delete', cls: 'danger', roles: A, quiet: 1, run: (r, done) => Pages.deleteAccount(r) }],
    fields: [{ n: 'employeeCode', l: 'Employee code', t: 'text', req: 1 }, { n: 'department', l: 'Department', t: 'ref', ref: '/departments', lab: d => d.name, req: 1 },
             { n: 'designation', l: 'Designation', t: 'text' }, { n: 'phone', l: 'Phone', t: 'text' }],
    cols: [{ l: 'Code', v: r => r.employeeCode }, { l: 'Name', v: r => stu(r) }, { l: 'Department', v: r => t(r.department, 'code') }, { l: 'Designation', v: r => r.designation },
           { l: 'Email', v: r => t(r.user, 'email') }, { l: 'Phone', v: r => r.phone }]
  },
  timetable: {
    title: 'Timetable', single: 'timetable entry', path: '/timetable', perm: W(A), dept: r => r.section && r.section.department,
    filter: (rows, me) => me.role === 'STUDENT' ? rows.filter(r => r.section && r.section.id === me.sectionId)
                        : me.role === 'FACULTY' ? rows.filter(r => r.faculty && r.faculty.id === me.facultyId) : rows,
    sort: (a, b) => dayIx(a.dayOfWeek) - dayIx(b.dayOfWeek) || String(a.startTime).localeCompare(String(b.startTime)),
    cols: [{ l: 'Day', v: r => r.dayOfWeek }, { l: 'Time', v: r => UI.fmtTime(r.startTime) + ' – ' + UI.fmtTime(r.endTime) },
           { l: 'Section', v: r => t(r.section && r.section.department, 'code') + '-' + t(r.section, 'name') }, { l: 'Subject', v: r => t(r.subject, 'name') },
           { l: 'Faculty', v: r => stu(r.faculty) }, { l: 'Room', v: r => t(r.classroom, 'roomNumber') }],
    fields: [
      { n: 'section', l: 'Section', t: 'ref', ref: '/sections', lab: s => t(s.department, 'code') + '-' + s.name, req: 1 },
      { n: 'subject', l: 'Subject', t: 'ref', ref: '/subjects', lab: subL, req: 1 },
      { n: 'faculty', l: 'Faculty', t: 'ref', ref: '/faculty', lab: f => f.employeeCode + ' – ' + stu(f), req: 1 },
      { n: 'classroom', l: 'Classroom', t: 'ref', ref: '/classrooms', lab: c => c.roomNumber, req: 1 },
      { n: 'dayOfWeek', l: 'Day', t: 'select', opts: DAYS, req: 1 },
      { n: 'startTime', l: 'Start', t: 'time', req: 1 }, { n: 'endTime', l: 'End', t: 'time', req: 1 }]
  },
  attendance: {
    title: 'Attendance', single: 'attendance record', path: '/attendance', perm: W(AF), dept: r => r.student && r.student.department,
    emptyStudent: 'No attendance has been recorded for you yet. It appears here once your faculty marks a class.',
    summary: (rows, me) => Sum.attendance(rows, me),
    sort: (a, b) => String(b.attendanceDate).localeCompare(String(a.attendanceDate)) || b.id - a.id,
    tools: [{ label: 'Mark class attendance', roles: AF, run: 'markAttendance' }],
    cols: [{ l: 'Date', v: r => UI.fmtDate(r.attendanceDate) }, { l: 'USN', v: r => t(r.student, 'usn') }, { l: 'Student', v: r => stu(r.student), roles: AF },
           { l: 'Subject', v: r => t(r.subject, 'name') }, { l: 'Status', v: r => r.present ? 'PRESENT' : 'ABSENT', badge: 1 }],
    fields: [{ n: 'student', l: 'Student', t: 'ref', ref: '/students', lab: stuL, req: 1 }, { n: 'subject', l: 'Subject', t: 'ref', ref: '/subjects', lab: subL, req: 1 },
             { n: 'attendanceDate', l: 'Date', t: 'date', req: 1 }, { n: 'present', l: 'Present', t: 'bool' }]
  },
  exams: {
    title: 'Exams', single: 'exam', path: '/exams', perm: W(AF), dept: r => r.subject && r.subject.department,
    sort: (a, b) => String(a.examDate).localeCompare(String(b.examDate)),
    cols: [{ l: 'Exam', v: r => r.name }, { l: 'Subject', v: r => t(r.subject, 'name') }, { l: 'Date', v: r => UI.fmtDate(r.examDate) }, { l: 'Max marks', v: r => r.maxMarks }, { l: 'Sem', v: r => r.semester }],
    fields: [{ n: 'name', l: 'Exam name', t: 'text', req: 1 }, { n: 'subject', l: 'Subject', t: 'ref', ref: '/subjects', lab: subL, req: 1 },
             { n: 'examDate', l: 'Date', t: 'date', req: 1 }, { n: 'maxMarks', l: 'Max marks', t: 'number', req: 1 }, { n: 'semester', l: 'Semester', t: 'number' }]
  },
  'exam-results': {
    title: 'Results', single: 'result', path: '/exam-results', perm: W(AF), dept: r => r.student && r.student.department,
    emptyStudent: 'No results have been published for you yet.',
    summary: (rows, me) => Sum.results(rows, me),
    tools: [{ label: 'Enter marks (bulk)', roles: AF, run: 'bulkMarks' }],
    cols: [{ l: 'Exam', v: r => t(r.exam, 'name') }, { l: 'Subject', v: r => t(r.exam && r.exam.subject, 'name') }, { l: 'USN', v: r => t(r.student, 'usn'), roles: AF },
           { l: 'Student', v: r => stu(r.student), roles: AF }, { l: 'Marks', v: r => r.marks + ' / ' + t(r.exam, 'maxMarks') }, { l: 'Grade', v: r => r.grade, badge: 1 }],
    fields: [{ n: 'exam', l: 'Exam', t: 'ref', ref: '/exams', lab: e => e.name + ' – ' + t(e.subject, 'name'), req: 1 },
             { n: 'student', l: 'Student', t: 'ref', ref: '/students', lab: stuL, req: 1 }, { n: 'marks', l: 'Marks', t: 'number', req: 1 }]
  },
  'hall-tickets': {
    title: 'Hall tickets', single: 'hall ticket', path: '/hall-tickets', perm: W(A), dept: r => r.student && r.student.department,
    emptyStudent: 'No hall tickets have been issued for you yet.',
    tools: [{ label: 'Issue hall tickets', roles: A, run: 'issueHallTickets' }],
    actions: [{ label: 'Print', roles: ALL, quiet: 1, run: r => Export.hallTicket(r) }],
    cols: [{ l: 'USN', v: r => t(r.student, 'usn') }, { l: 'Student', v: r => stu(r.student), roles: AF }, { l: 'Exam', v: r => t(r.exam && r.exam.subject, 'name') },
           { l: 'Exam date', v: r => UI.fmtDate(r.exam && r.exam.examDate) }, { l: 'Seat', v: r => r.seatNumber }, { l: 'Hall', v: r => r.hallName }],
    fields: [{ n: 'student', l: 'Student', t: 'ref', ref: '/students', lab: stuL, req: 1 }, { n: 'exam', l: 'Exam', t: 'ref', ref: '/exams', lab: e => e.name + ' – ' + t(e.subject, 'name'), req: 1 },
             { n: 'seatNumber', l: 'Seat number', t: 'text' }, { n: 'hallName', l: 'Hall', t: 'text' }, { n: 'issuedOn', l: 'Issued on', t: 'date' }]
  },
  assignments: {
    title: 'Assignments', single: 'assignment', path: '/assignments', perm: W(AF), dept: r => r.subject && r.subject.department,
    actions: [
      { label: 'Submit work', roles: ['STUDENT'], quiet: 1, run: (r, done) => Pages.submitWork(r, done) },
      { label: 'Submissions', roles: AF, quiet: 1, run: r => Pages.viewSubmissions(r) }],
    filter: (rows, me) => me.role === 'STUDENT' ? rows.filter(r => r.section && r.section.id === me.sectionId) : rows,
    sort: (a, b) => String(a.dueDate).localeCompare(String(b.dueDate)),
    cols: [{ l: 'Title', v: r => r.title }, { l: 'Subject', v: r => t(r.subject, 'name') }, { l: 'Section', v: r => t(r.section && r.section.department, 'code') + '-' + t(r.section, 'name') },
           { l: 'Faculty', v: r => stu(r.faculty) }, { l: 'Due', v: r => UI.fmtDate(r.dueDate) }, { l: 'Marks', v: r => r.maxMarks }],
    fields: [{ n: 'title', l: 'Title', t: 'text', req: 1, full: 1 }, { n: 'description', l: 'Description', t: 'textarea', full: 1 },
             { n: 'subject', l: 'Subject', t: 'ref', ref: '/subjects', lab: subL, req: 1 },
             { n: 'section', l: 'Section', t: 'ref', ref: '/sections', lab: s => t(s.department, 'code') + '-' + s.name, req: 1 },
             { n: 'faculty', l: 'Faculty', t: 'ref', ref: '/faculty', lab: f => f.employeeCode + ' – ' + stu(f), def: me => me.facultyId },
             { n: 'dueDate', l: 'Due date', t: 'date', req: 1 }, { n: 'maxMarks', l: 'Max marks', t: 'number' }]
  },
  'fee-payments': {
    title: 'Fees', single: 'fee record', path: '/fee-payments', perm: W(A), dept: r => r.student && r.student.department,
    emptyStudent: 'No fee records yet. Please contact the accounts office.',
    summary: (rows, me) => Sum.fees(rows, me),
    actions: [{ label: 'Pay online', roles: ['STUDENT'], cls: 'primary', quiet: 1, show: r => r.status !== 'PAID', run: (r, done) => Pages.payFee(r, done) },
              { label: 'Receipt', roles: ['STUDENT', 'ADMIN'], quiet: 1, show: r => r.status === 'PAID', run: r => Export.receipt(r) }],
    sort: (a, b) => String(a.status).localeCompare(String(b.status)) || b.id - a.id,
    cols: [{ l: 'USN', v: r => t(r.student, 'usn'), roles: A }, { l: 'Student', v: r => stu(r.student), roles: A }, { l: 'Fee', v: r => r.feeType }, { l: 'Amount', v: r => UI.money(r.amount) },
           { l: 'Due', v: r => UI.fmtDate(r.dueDate) }, { l: 'Paid on', v: r => UI.fmtDate(r.paymentDate) }, { l: 'Reference', v: r => r.reference }, { l: 'Status', v: r => r.status, badge: 1 }],
    fields: [{ n: 'student', l: 'Student', t: 'ref', ref: '/students', lab: stuL, req: 1 }, { n: 'feeType', l: 'Fee type', t: 'text', req: 1 }, { n: 'amount', l: 'Amount (₹)', t: 'number', req: 1 },
             { n: 'dueDate', l: 'Due date', t: 'date' }, { n: 'paymentDate', l: 'Payment date', t: 'date' }, { n: 'status', l: 'Status', t: 'select', opts: ['PAID', 'PENDING', 'OVERDUE'], req: 1 }, { n: 'reference', l: 'Reference', t: 'text' }]
  },
  'leave-requests': {
    title: 'Leave requests', single: 'leave request', path: '/leave-requests', dept: r => r.student && r.student.department,
    emptyStudent: 'You have not applied for any leave. Use the Add button to apply.',
    perm: { c: ALL, u: AF, d: AF },
    sort: (a, b) => (a.status === 'PENDING' ? 0 : 1) - (b.status === 'PENDING' ? 0 : 1) || b.id - a.id,
    cols: [{ l: 'USN', v: r => t(r.student, 'usn'), roles: AF }, { l: 'Student', v: r => stu(r.student), roles: AF }, { l: 'From', v: r => UI.fmtDate(r.fromDate) },
           { l: 'To', v: r => UI.fmtDate(r.toDate) }, { l: 'Reason', v: r => r.reason }, { l: 'Status', v: r => r.status, badge: 1 }],
    fields: [{ n: 'student', l: 'Student', t: 'ref', ref: '/students', lab: stuL, req: 1, roles: AF }, { n: 'fromDate', l: 'From', t: 'date', req: 1 }, { n: 'toDate', l: 'To', t: 'date', req: 1 },
             { n: 'reason', l: 'Reason', t: 'textarea', req: 1, full: 1 }],
    actions: [
      { label: 'Approve', roles: AF, show: r => r.status === 'PENDING', run: r => API.put('/leave-requests/' + r.id + '/status?value=APPROVED') },
      { label: 'Reject', cls: 'danger', roles: AF, show: r => r.status === 'PENDING', run: r => API.put('/leave-requests/' + r.id + '/status?value=REJECTED') }]
  },
  events: {
    title: 'Events', single: 'event', path: '/events', perm: W(A),
    sort: (a, b) => String(a.eventDate).localeCompare(String(b.eventDate)),
    cols: [{ l: 'Event', v: r => r.title }, { l: 'Date', v: r => UI.fmtDate(r.eventDate) }, { l: 'Venue', v: r => r.venue }, { l: 'Register by', v: r => UI.fmtDate(r.registrationDeadline) }, { l: 'Details', v: r => r.description }],
    fields: [{ n: 'title', l: 'Title', t: 'text', req: 1, full: 1 }, { n: 'description', l: 'Description', t: 'textarea', full: 1 }, { n: 'eventDate', l: 'Date', t: 'date', req: 1 },
             { n: 'venue', l: 'Venue', t: 'text' }, { n: 'registrationDeadline', l: 'Registration deadline', t: 'datetime' }]
  },
  announcements: {
    title: 'Announcements', single: 'announcement', path: '/announcements', perm: W(AF),
    sort: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
    cols: [{ l: 'Title', v: r => r.title }, { l: 'Audience', v: r => r.audience, badge: 1 }, { l: 'Message', v: r => r.message }, { l: 'Posted by', v: r => t(r.postedBy, 'fullName') }, { l: 'Date', v: r => UI.fmtDate(r.createdAt) }],
    fields: [{ n: 'title', l: 'Title', t: 'text', req: 1, full: 1 }, { n: 'message', l: 'Message', t: 'textarea', req: 1, full: 1 }, { n: 'audience', l: 'Audience', t: 'select', opts: ['ALL', 'STUDENTS', 'FACULTY'], req: 1 }]
  },
  calendar: {
    title: 'Academic calendar', single: 'calendar entry', path: '/calendar', perm: W(A),
    sort: (a, b) => String(a.entryDate).localeCompare(String(b.entryDate)),
    cols: [{ l: 'Date', v: r => UI.fmtDate(r.entryDate) }, { l: 'Title', v: r => r.title }, { l: 'Type', v: r => r.entryType, badge: 1 }, { l: 'Notes', v: r => r.description }],
    fields: [{ n: 'title', l: 'Title', t: 'text', req: 1 }, { n: 'entryDate', l: 'Date', t: 'date', req: 1 }, { n: 'entryType', l: 'Type', t: 'select', opts: ['ACADEMIC', 'EXAM', 'HOLIDAY', 'EVENT'], req: 1 },
             { n: 'description', l: 'Notes', t: 'textarea', full: 1 }]
  },
  notifications: {
    title: 'Notifications', single: 'notification', path: '/notifications', perm: { c: A, u: A, d: A },
    emptyStudent: 'You have no notifications.',
    tools: [{ label: 'Mark all read', roles: ALL, run: 'markAllRead' }],
    sort: (a, b) => (a.seen ? 1 : 0) - (b.seen ? 1 : 0) || b.id - a.id,
    cols: [{ l: 'Title', v: r => r.title }, { l: 'Message', v: r => r.message }, { l: 'To', v: r => t(r.recipient, 'fullName'), roles: A }, { l: 'Date', v: r => UI.fmtDate(r.createdAt) }, { l: 'Status', v: r => r.seen ? 'READ' : 'NEW', badge: 1 }],
    fields: [{ n: 'recipient', l: 'Send to', t: 'ref', ref: '/admin/users', lab: u => u.fullName + ' (' + u.role.toLowerCase() + ')', req: 1 }, { n: 'title', l: 'Title', t: 'text', req: 1 },
             { n: 'message', l: 'Message', t: 'textarea', full: 1 }],
    actions: [{ label: 'Mark read', show: r => !r.seen, run: r => API.patch('/notifications/' + r.id + '/seen') }]
  }
};

R.audit = {
  title: 'Audit log', single: 'entry', path: '/admin/audit-logs', perm: {},
  cols: [{ l: 'When', v: r => r.createdAt ? new Date(r.createdAt).toLocaleString('en-IN') : '' }, { l: 'User', v: r => r.username }, { l: 'Role', v: r => r.role },
         { l: 'Action', v: r => r.action, badge: 1 }, { l: 'Record', v: r => r.entityName ? r.entityName + (r.entityId ? ' #' + r.entityId : '') : '' }, { l: 'Detail', v: r => r.detail }]
};

/* Sidebar navigation: [route, label, icon, roles, group] */
const NAV = [
  ['dashboard', 'Dashboard', 'home', ALL, null], ['profile', 'My profile', 'user', ALL, null],
  ['users', 'Users', 'user', A, 'People'], ['approvals', 'Approval requests', 'check', A, 'People'], ['students', 'Students', 'users', AF, 'People'], ['faculty', 'Faculty', 'users', A, 'People'],
  ['timetable', 'Timetable', 'clock', ALL, 'Academics'], ['attendance', 'Attendance', 'check', ALL, 'Academics'], ['assignments', 'Assignments', 'file', ALL, 'Academics'],
  ['materials', 'Study materials', 'book', ALL, 'Academics'], ['attendance-report', 'Attendance report', 'check', AF, 'Academics'],
  ['exams', 'Exams', 'book', AF, 'Academics'], ['exam-results', 'Results', 'award', ALL, 'Academics'], ['result-analysis', 'Result analysis', 'layers', AF, 'Academics'], ['progress', 'My progress', 'award', ['STUDENT'], 'Academics'], ['hall-tickets', 'Hall tickets', 'ticket', ['ADMIN', 'STUDENT'], 'Academics'],
  ['departments', 'Departments', 'building', A, 'Structure'], ['courses', 'Courses', 'book', A, 'Structure'], ['sections', 'Sections', 'layers', A, 'Structure'],
  ['subjects', 'Subjects', 'book', A, 'Structure'], ['classrooms', 'Classrooms', 'building', A, 'Structure'],
  ['fee-payments', 'Fees', 'card', ['ADMIN', 'STUDENT'], 'Office'], ['fee-defaulters', 'Fee defaulters', 'card', A, 'Office'], ['leave-requests', 'Leave requests', 'file', ALL, 'Office'], ['uploads', 'Bulk upload', 'upload', AF, 'Office'],
  ['announcements', 'Announcements', 'mega', ALL, 'Campus'], ['events', 'Events', 'cal', ALL, 'Campus'], ['calendar', 'Calendar', 'cal', ALL, 'Campus'], ['notifications', 'Notifications', 'bell', ALL, 'Campus'],
  ['reports', 'Reports', 'layers', A, 'System'], ['audit', 'Audit log', 'file', A, 'System'],
  ['help', 'Help', 'book', ALL, 'System']
];
