/* ===== bulk upload from Excel (.xlsx) or CSV ===== */
const Importer = {};

Importer.parseCSV = function (text) {
  text = String(text).replace(/^\ufeff/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const d = first.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');   // comma, semicolon or tab
  const rows = []; let row = [], f = '', q = false;
  const endField = () => { row.push(f); f = ''; };
  const endRow = () => { endField(); if (row.some(c => c.trim() !== '')) rows.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === d) endField();
    else if (c === '\n') endRow();
    else if (c !== '\r') f += c;
  }
  if (f !== '' || row.length) endRow();
  return rows;
};

const IMP = {
  s: v => (v == null ? '' : String(v).trim()),
  req(r, k) { const v = IMP.s(r[k]); if (!v) throw new Error('"' + k + '" is required'); return v; },
  date(v) {
    v = IMP.s(v);
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else { m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(v); if (!m) throw new Error('Invalid date "' + v + '" (use YYYY-MM-DD or DD/MM/YYYY)'); d = +m[1]; mo = +m[2]; y = +m[3]; }
    const t = new Date(Date.UTC(y, mo - 1, d));
    if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) throw new Error('Invalid date "' + v + '"');
    return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  },
  time(v) {
    const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(IMP.s(v));
    if (!m || +m[1] > 23 || +m[2] > 59) throw new Error('Invalid time "' + v + '" (use HH:MM)');
    return String(m[1]).padStart(2, '0') + ':' + m[2];
  },
  datetime(v) { const p = IMP.s(v).split(/[ T]/); return IMP.date(p[0]) + 'T' + (p[1] ? IMP.time(p[1]) : '23:59'); },
  num(v, label) { const n = Number(IMP.s(v)); if (IMP.s(v) === '' || isNaN(n)) throw new Error('"' + label + '" must be a number'); return n; },
  oneOf(v, list, label) { const u = IMP.s(v).toUpperCase(); if (!list.includes(u)) throw new Error('"' + label + '" must be one of ' + list.join(', ')); return u; },
  bool(v) {
    const u = IMP.s(v).toLowerCase();
    if (['yes', 'y', 'true', '1', 'present', 'p'].includes(u)) return true;
    if (['no', 'n', 'false', '0', 'absent', 'a'].includes(u)) return false;
    throw new Error('"present" must be yes or no');
  },
  day(v) { const u = IMP.s(v).toUpperCase(); const h = DAYS.find(d => d === u || (u.length === 3 && d.startsWith(u))); if (!h) throw new Error('Invalid day "' + v + '" (Monday to Saturday)'); return h; }
};

/** Loads the lookup lists a config needs and builds code -> record maps. */
Importer.context = async function (needs) {
  const paths = { departments: '/departments', sections: '/sections', subjects: '/subjects', faculty: '/faculty', classrooms: '/classrooms', students: '/students', exams: '/exams' };
  const data = {};
  await Promise.all(needs.map(async n => { data[n] = await API.get(paths[n]); }));
  const up = s => String(s == null ? '' : s).trim().toUpperCase();
  const idx = (list, f) => { const m = {}; (list || []).forEach(x => { m[up(f(x))] = x; }); return m; };
  const ctx = {
    departments: idx(data.departments, d => d.code),
    sections: idx(data.sections, s => s.department.code + '-' + s.name),
    subjects: idx(data.subjects, s => s.code),
    faculty: idx(data.faculty, f => f.employeeCode),
    classrooms: idx(data.classrooms, c => c.roomNumber),
    students: idx(data.students, s => s.usn),
    exams: {}
  };
  (data.exams || []).forEach(e => { const k = up(e.subject && e.subject.code); (ctx.exams[k] = ctx.exams[k] || []).push(e); });
  ctx.find = (map, key, label) => { const v = map[up(key)]; if (!v) throw new Error(label + ' "' + key + '" not found'); return v; };
  ctx.exam = (subjectCode, name) => {
    const list = ctx.exams[up(subjectCode)] || [], f = name ? list.filter(e => up(e.name) === up(name)) : list;
    if (!f.length) throw new Error('No exam found for subject "' + subjectCode + '"' + (name ? ' named "' + name + '"' : ''));
    if (f.length > 1) throw new Error('Several exams exist for "' + subjectCode + '": add the exam_name column');
    return f[0];
  };
  return ctx;
};

/** cols: [name, required?, example]. parse() builds the API payload; existing()/dup() detect records that are already there. */
const ID = o => ({ id: o.id });
const IMPORTS = {
  events: {
    title: 'Events', desc: 'Campus events with date, venue and registration deadline.', roles: ['ADMIN'], path: '/events', needs: [],
    cols: [['title', 1, 'Tech Fest'], ['description', 0, 'Annual technical festival'], ['date', 1, '2026-12-15'], ['venue', 0, 'Main Auditorium'], ['registration_deadline', 0, '2026-12-10 17:00']],
    parse: r => ({ title: IMP.req(r, 'title'), description: IMP.s(r.description) || null, eventDate: IMP.date(IMP.req(r, 'date')), venue: IMP.s(r.venue) || null, registrationDeadline: IMP.s(r.registration_deadline) ? IMP.datetime(r.registration_deadline) : null }),
    existing: x => (x.title + '|' + x.eventDate).toLowerCase(), dup: p => (p.title + '|' + p.eventDate).toLowerCase()
  },
  calendar: {
    title: 'Academic calendar', desc: 'Holidays, exam dates and academic milestones.', roles: ['ADMIN'], path: '/calendar', needs: [],
    cols: [['title', 1, 'Republic Day'], ['date', 1, '2027-01-26'], ['type', 1, 'HOLIDAY'], ['description', 0, '']],
    parse: r => ({ title: IMP.req(r, 'title'), entryDate: IMP.date(IMP.req(r, 'date')), entryType: IMP.oneOf(IMP.req(r, 'type'), ['ACADEMIC', 'EXAM', 'HOLIDAY', 'EVENT'], 'type'), description: IMP.s(r.description) || null }),
    existing: x => (x.title + '|' + x.entryDate).toLowerCase(), dup: p => (p.title + '|' + p.entryDate).toLowerCase()
  },
  timetable: {
    title: 'Timetable', desc: 'Class schedule. It appears for the section\'s students and for the faculty member.', roles: ['ADMIN'], path: '/timetable', needs: ['sections', 'subjects', 'faculty', 'classrooms'],
    cols: [['section', 1, 'CSE-A'], ['subject_code', 1, 'CSE501'], ['faculty_code', 1, 'EMP001'], ['room', 1, 'R-101'], ['day', 1, 'Monday'], ['start_time', 1, '09:00'], ['end_time', 1, '10:00']],
    parse(r, c) {
      const p = { section: ID(c.find(c.sections, IMP.req(r, 'section'), 'Section')), subject: ID(c.find(c.subjects, IMP.req(r, 'subject_code'), 'Subject')),
        faculty: ID(c.find(c.faculty, IMP.req(r, 'faculty_code'), 'Faculty')), classroom: ID(c.find(c.classrooms, IMP.req(r, 'room'), 'Room')),
        dayOfWeek: IMP.day(IMP.req(r, 'day')), startTime: IMP.time(IMP.req(r, 'start_time')), endTime: IMP.time(IMP.req(r, 'end_time')) };
      if (p.endTime <= p.startTime) throw new Error('end_time must be after start_time');
      return p;
    },
    existing: x => [x.section && x.section.id, x.dayOfWeek, String(x.startTime).slice(0, 5)].join('|'), dup: p => [p.section.id, p.dayOfWeek, p.startTime].join('|')
  },
  exams: {
    title: 'Exams', desc: 'Exam schedule per subject.', roles: ['ADMIN', 'FACULTY'], path: '/exams', needs: ['subjects'],
    cols: [['name', 1, 'Internal Assessment 2'], ['subject_code', 1, 'CSE501'], ['date', 1, '2026-12-20'], ['max_marks', 1, '100'], ['semester', 0, '5']],
    parse: (r, c) => ({ name: IMP.req(r, 'name'), subject: ID(c.find(c.subjects, IMP.req(r, 'subject_code'), 'Subject')), examDate: IMP.date(IMP.req(r, 'date')), maxMarks: IMP.num(IMP.req(r, 'max_marks'), 'max_marks'), semester: IMP.s(r.semester) ? IMP.num(r.semester, 'semester') : null }),
    existing: x => (x.name + '|' + (x.subject && x.subject.id)).toLowerCase(), dup: p => (p.name + '|' + p.subject.id).toLowerCase()
  },
  'exam-results': {
    title: 'Results', desc: 'Marks per student. Grades are calculated automatically. Existing results are skipped (use "Enter marks" to change one).', roles: ['ADMIN', 'FACULTY'], path: '/exam-results', needs: ['students', 'exams'],
    cols: [['usn', 1, '1CS22CS001A'], ['subject_code', 1, 'CSE501'], ['exam_name', 0, 'Internal Assessment 1'], ['marks', 1, '78']],
    parse(r, c) {
      const ex = c.exam(IMP.req(r, 'subject_code'), IMP.s(r.exam_name)), marks = IMP.num(IMP.req(r, 'marks'), 'marks'), max = ex.maxMarks || 100;
      if (marks < 0 || marks > max) throw new Error('marks must be between 0 and ' + max);
      return { exam: ID(ex), student: ID(c.find(c.students, IMP.req(r, 'usn'), 'USN')), marks };
    },
    existing: x => (x.exam && x.exam.id) + '|' + (x.student && x.student.id), dup: p => p.exam.id + '|' + p.student.id
  },
  'hall-tickets': {
    title: 'Hall tickets', desc: 'Hall ticket per student and exam.', roles: ['ADMIN'], path: '/hall-tickets', needs: ['students', 'exams'],
    cols: [['usn', 1, '1CS22CS001A'], ['subject_code', 1, 'CSE501'], ['exam_name', 0, ''], ['seat_number', 0, 'S101'], ['hall', 0, 'R-101']],
    parse: (r, c) => ({ exam: ID(c.exam(IMP.req(r, 'subject_code'), IMP.s(r.exam_name))), student: ID(c.find(c.students, IMP.req(r, 'usn'), 'USN')), seatNumber: IMP.s(r.seat_number) || null, hallName: IMP.s(r.hall) || null, issuedOn: new Date().toISOString().slice(0, 10) }),
    existing: x => (x.exam && x.exam.id) + '|' + (x.student && x.student.id), dup: p => p.exam.id + '|' + p.student.id
  },
  attendance: {
    title: 'Attendance', desc: 'One row per student per class.', roles: ['ADMIN', 'FACULTY'], path: '/attendance', needs: ['students', 'subjects'],
    cols: [['usn', 1, '1CS22CS001A'], ['subject_code', 1, 'CSE501'], ['date', 1, '2026-11-20'], ['present', 1, 'yes']],
    parse: (r, c) => ({ student: ID(c.find(c.students, IMP.req(r, 'usn'), 'USN')), subject: ID(c.find(c.subjects, IMP.req(r, 'subject_code'), 'Subject')), attendanceDate: IMP.date(IMP.req(r, 'date')), present: IMP.bool(IMP.req(r, 'present')) }),
    existing: x => [x.student && x.student.id, x.subject && x.subject.id, x.attendanceDate].join('|'), dup: p => [p.student.id, p.subject.id, p.attendanceDate].join('|')
  },
  'fee-payments': {
    title: 'Fees', desc: 'Fee records per student.', roles: ['ADMIN'], path: '/fee-payments', needs: ['students'],
    cols: [['usn', 1, '1CS22CS001A'], ['fee_type', 1, 'Tuition Fee'], ['amount', 1, '45000'], ['due_date', 0, '2026-12-31'], ['status', 1, 'PENDING'], ['payment_date', 0, ''], ['reference', 0, '']],
    parse(r, c) {
      const status = IMP.oneOf(IMP.req(r, 'status'), ['PAID', 'PENDING', 'OVERDUE'], 'status'), amount = IMP.num(IMP.req(r, 'amount'), 'amount');
      if (amount <= 0) throw new Error('"amount" must be above 0');
      return { student: ID(c.find(c.students, IMP.req(r, 'usn'), 'USN')), feeType: IMP.req(r, 'fee_type'), amount, dueDate: IMP.s(r.due_date) ? IMP.date(r.due_date) : null, status,
        paymentDate: IMP.s(r.payment_date) ? IMP.date(r.payment_date) : (status === 'PAID' ? new Date().toISOString().slice(0, 10) : null), reference: IMP.s(r.reference) || null };
    },
    existing: x => [x.student && x.student.id, String(x.feeType).toLowerCase(), x.dueDate || ''].join('|'), dup: p => [p.student.id, p.feeType.toLowerCase(), p.dueDate || ''].join('|')
  },
  users: {
    title: 'Users', desc: 'Create many students, faculty or admins at once. Ask everyone to change the password after the first sign-in.', roles: ['ADMIN'], path: '/admin/users', needs: ['departments', 'sections'], secret: ['password'],
    cols: [['role', 1, 'STUDENT'], ['full_name', 1, 'Asha Rao'], ['email', 1, 'asha@college.edu'], ['password', 1, 'Welcome@123'], ['username', 0, ''], ['usn', 0, '1CS23CS001A'], ['employee_code', 0, ''], ['department_code', 0, 'CSE'], ['section', 0, 'CSE-A'], ['semester', 0, '3'], ['phone', 0, '']],
    parse(r, c) {
      const role = IMP.oneOf(IMP.req(r, 'role'), ['STUDENT', 'FACULTY', 'ADMIN'], 'role'), pw = IMP.req(r, 'password');
      if (pw.length < 8) throw new Error('password needs at least 8 characters');
      const p = { role, fullName: IMP.req(r, 'full_name'), email: IMP.req(r, 'email').toLowerCase(), password: pw, username: IMP.s(r.username) || null, phone: IMP.s(r.phone) || null, usn: null, employeeCode: null, departmentId: null, sectionId: null, semester: null };
      if (role !== 'ADMIN') p.departmentId = c.find(c.departments, IMP.req(r, 'department_code'), 'Department').id;
      if (role === 'STUDENT') {
        p.usn = IMP.req(r, 'usn').toUpperCase();
        if (IMP.s(r.section)) p.sectionId = c.find(c.sections, r.section, 'Section').id;
        if (IMP.s(r.semester)) p.semester = IMP.num(r.semester, 'semester');
      }
      if (role === 'FACULTY') p.employeeCode = IMP.req(r, 'employee_code').toUpperCase();
      return p;
    },
    existing: x => String(x.email || '').toLowerCase(), dup: p => p.email
  }
};

/** Pure function (easy to test): parses the CSV text and sorts rows into ready / duplicate / invalid. */
Importer.analyze = function (cfg, ctx, have, text) { return Importer.analyzeRows(cfg, ctx, have, Importer.parseCSV(text)); };

Importer.analyzeRows = function (cfg, ctx, have, rows) {
  if (rows.length < 2) return { error: 'The file has no data rows.' };
  if (rows.length > 2001) return { error: 'Too many rows (limit 2000 per file). Split the file and import it in parts.' };
  const head = rows[0].map(h => h.trim().toLowerCase().replace(/[\s\-]+/g, '_'));
  const missing = cfg.cols.filter(c => c[1] && !head.includes(c[0])).map(c => c[0]);
  if (missing.length) return { error: 'Missing column(s): ' + missing.join(', ') + '. Download the template to see the expected columns.' };
  const ready = [], bad = [], seen = new Set(have);
  let skipped = 0;
  rows.slice(1).forEach((cells, i) => {
    const r = {};
    head.forEach((h, j) => { r[h] = cells[j] == null ? '' : cells[j]; });
    try {
      const payload = cfg.parse(r, ctx), key = cfg.dup(payload);
      if (seen.has(key)) { skipped++; return; }
      seen.add(key);
      ready.push({ line: i + 2, payload, r });
    } catch (e) { bad.push({ line: i + 2, msg: e.message }); }
  });
  return { ready, bad, skipped, total: rows.length - 1, head };
};

Importer.template = function (key) {
  const cfg = IMPORTS[key];
  const q = v => '"' + String(v).replace(/"/g, '""') + '"';
  const csv = [cfg.cols.map(c => c[0]).join(','), cfg.cols.map(c => q(c[2])).join(',')].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = key + '-template.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

/* ----- Excel (.xlsx) support: the SheetJS library is loaded from cdnjs only when needed ----- */
Importer.XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
Importer.xlsx = async function () {
  if (window.XLSX) return window.XLSX;
  try { await loadScript(Importer.XLSX_URL); } catch (e) { throw new Error('Could not load the Excel helper (internet needed). Use the CSV version instead.'); }
  if (!window.XLSX) throw new Error('Could not load the Excel helper. Use the CSV version instead.');
  return window.XLSX;
};

/** Text of one Excel cell. Dates/times are stored by Excel as numbers, so they are converted here (no timezone surprises). */
Importer.cellText = function (X, c) {
  if (!c || c.v == null) return '';
  if (c.t === 'b') return c.v ? 'TRUE' : 'FALSE';
  if (c.t === 'n' && c.z && X.SSF.is_date(c.z)) {
    const total = Math.round(c.v * 1440), day = Math.floor(total / 1440), mins = total % 1440;
    const hhmm = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
    if (c.v < 1) return hhmm;
    const d = new Date((day - 25569) * 86400000);
    const ds = d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
    return mins ? ds + ' ' + hhmm : ds;
  }
  return String(c.v);
};

Importer.sheetToRows = function (X, buf) {
  const wb = X.read(buf, { type: 'array', cellNF: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  if (!ws || !ws['!ref']) return [];
  const rg = X.utils.decode_range(ws['!ref']), rows = [];
  for (let R = rg.s.r; R <= rg.e.r; R++) {
    const row = [];
    for (let C = rg.s.c; C <= rg.e.c; C++) row.push(Importer.cellText(X, ws[X.utils.encode_cell({ r: R, c: C })]));
    if (row.some(x => x.trim() !== '')) rows.push(row);
  }
  return rows;
};

Importer.buildTemplate = function (X, key) {
  const cfg = IMPORTS[key];
  const data = X.utils.aoa_to_sheet([cfg.cols.map(c => c[0]), cfg.cols.map(c => c[2])]);
  data['!cols'] = cfg.cols.map(c => ({ wch: Math.max(14, c[0].length + 3) }));
  const info = X.utils.aoa_to_sheet([['Column', 'Required', 'Example']].concat(cfg.cols.map(c => [c[0], c[1] ? 'Yes' : 'No', c[2]])).concat([[], ['Fill in the "Data" sheet. Keep the first (header) row. Replace or delete the example row.'], ['Dates: YYYY-MM-DD or DD/MM/YYYY. Times: HH:MM. Rows that already exist are skipped.']]));
  info['!cols'] = [{ wch: 24 }, { wch: 10 }, { wch: 28 }];
  const wb = X.utils.book_new();
  X.utils.book_append_sheet(wb, data, 'Data');
  X.utils.book_append_sheet(wb, info, 'Instructions');
  return wb;
};

Importer.templateXlsx = async function (key) {
  const X = await Importer.xlsx();
  X.writeFile(Importer.buildTemplate(X, key), key + '-template.xlsx');
};

Importer.open = async function (key, done) {
  const cfg = IMPORTS[key];
  const [ctx, existing] = await Promise.all([Importer.context(cfg.needs || []), API.get(cfg.path)]);
  const have = new Set(existing.map(cfg.existing));
  let ready = [];
  const m = UI.modal({
    title: 'Import ' + cfg.title + ' from CSV', okText: 'Import', wide: true,
    body: '<p style="margin:0 0 8px">' + UI.esc(cfg.desc) + '</p>' +
      '<div class="tbl-wrap" style="margin-bottom:12px"><table><thead><tr><th>Column</th><th>Required</th><th>Example</th></tr></thead><tbody>' +
      cfg.cols.map(c => '<tr><td><code>' + UI.esc(c[0]) + '</code></td><td>' + (c[1] ? 'Yes' : 'No') + '</td><td>' + UI.esc(c[2]) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<div class="toolbar" style="margin-bottom:8px"><button class="btn primary" id="impTpl" type="button">' + UI.icon('download') + ' Excel template (.xlsx)</button><button class="btn" id="impCsv" type="button">CSV template</button></div>' +
      '<div class="filebox"><label>Choose your filled file: Excel (.xlsx) or CSV</label><input id="impFile" type="file" accept=".xlsx,.xls,.csv,text/csv"></div><div id="impSum" style="margin-top:12px"></div>',
    onOk: async () => {
      if (!ready.length) throw new Error('Choose a CSV file that has at least one valid row.');
      const btn = m.el.querySelector('[data-ok]'), total = ready.length, fails = [], failedRows = [];
      let next = 0, ok = 0;
      const worker = async () => {
        while (next < ready.length) {
          const row = ready[next++];
          try { await API.post(cfg.post || cfg.path, row.payload); ok++; have.add(cfg.dup(row.payload)); }
          catch (e) { fails.push('Row ' + row.line + ': ' + e.message); failedRows.push(row); }
          btn.textContent = 'Importing ' + (ok + fails.length) + ' / ' + total + '…';
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      btn.textContent = 'Import';
      ready = failedRows;
      done();
      if (fails.length) throw new Error(ok + ' imported, ' + fails.length + ' failed. ' + fails.slice(0, 3).join(' · '));
      UI.toast('Imported ' + ok + ' ' + cfg.title.toLowerCase() + ' record' + (ok === 1 ? '' : 's'), 'ok');
    }
  });
  m.el.querySelector('#impTpl').addEventListener('click', () => Importer.templateXlsx(key).catch(x => UI.toast(x.message, 'bad')));
  m.el.querySelector('#impCsv').addEventListener('click', () => Importer.template(key));
  m.el.querySelector('#impFile').addEventListener('change', async e => {
    const sum = m.el.querySelector('#impSum'), f = e.target.files[0];
    ready = []; sum.innerHTML = '';
    if (!f) return;
    let parsed;
    try {
      if (/\.(xlsx|xls)$/i.test(f.name)) parsed = Importer.sheetToRows(await Importer.xlsx(), await f.arrayBuffer());
      else parsed = Importer.parseCSV(await f.text());
    } catch (x) { sum.innerHTML = '<div class="err">' + UI.esc(x.message || 'Could not read the file.') + '</div>'; return; }
    const res = Importer.analyzeRows(cfg, ctx, have, parsed);
    if (res.error) { sum.innerHTML = '<div class="err">' + UI.esc(res.error) + '</div>'; return; }
    ready = res.ready;
    const show = res.head.filter(h => !(cfg.secret || []).includes(h)).slice(0, 6);
    sum.innerHTML = '<div class="' + (res.ready.length ? 'okmsg' : 'err') + '">' + res.ready.length + ' of ' + res.total + ' rows are ready to import' +
      (res.skipped ? ' · ' + res.skipped + ' already exist (skipped)' : '') + (res.bad.length ? ' · ' + res.bad.length + ' have problems' : '') + '.</div>' +
      (res.bad.length ? '<div class="err" style="margin-top:8px"><b>Fix these rows in your file:</b><br>' + res.bad.slice(0, 8).map(b => 'Row ' + b.line + ': ' + UI.esc(b.msg)).join('<br>') + (res.bad.length > 8 ? '<br>…and ' + (res.bad.length - 8) + ' more' : '') + '</div>' : '') +
      (res.ready.length ? '<div class="tbl-wrap" style="margin-top:8px;max-height:200px;overflow:auto"><table><thead><tr><th>Row</th>' + show.map(h => '<th>' + UI.esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
        res.ready.slice(0, 5).map(x => '<tr><td>' + x.line + '</td>' + show.map(h => '<td>' + UI.esc(x.r[h]) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '');
  });
};

/* ===== Bulk upload page ===== */
Pages.uploads = async function (root) {
  const me = window.ME, keys = Object.keys(IMPORTS).filter(k => IMPORTS[k].roles.includes(me.role));
  root.innerHTML = '<div class="card" style="margin-bottom:16px"><h3>What is this page?</h3>' +
    '<p style="margin:0 0 10px">Instead of typing records one by one, you can fill many of them in an Excel sheet and upload the sheet in one go.' + (me.role === 'FACULTY' ? ' As a faculty member you can upload <b>exam schedules, marks and attendance</b> this way.' : '') + '</p>' +
    '<ol style="margin:0;padding-left:20px;line-height:1.8"><li>Click <b>Excel template</b> on a card below. A spreadsheet downloads with the column names already in it.</li>' +
    '<li>Open it in Excel, type your rows (replace the example row) and save.</li>' +
    '<li>Click <b>Import file</b> on the same card and choose that spreadsheet. You see a preview and any mistakes <b>before</b> anything is saved.</li></ol>' +
    '<p class="muted" style="margin:10px 0 0">Rows that already exist are skipped, so uploading the same file twice is safe. You never have to use this page: every item can also be added by hand on its own page.</p></div>' +
    '<div class="grid g2" id="upl">' + keys.map(k => '<div class="card"><h3>' + UI.esc(IMPORTS[k].title) + '</h3><p class="muted" style="margin:0 0 10px">' + UI.esc(IMPORTS[k].desc) + '</p>' +
      '<p style="margin:0 0 12px;font-size:12.5px"><b>Columns:</b> ' + IMPORTS[k].cols.map(c => '<code>' + UI.esc(c[0]) + (c[1] ? '*' : '') + '</code>').join(' ') + '</p>' +
      '<div class="toolbar" style="margin:0"><button class="btn" data-t="' + k + '">' + UI.icon('download') + ' Excel template</button><button class="btn primary" data-i="' + k + '">' + UI.icon('upload') + ' Import file</button></div></div>').join('') + '</div>';
  $q('#upl', root).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) Importer.templateXlsx(b.dataset.t).catch(x => UI.toast(x.message, 'bad'));
    if (b.dataset.i) Importer.open(b.dataset.i, () => {}).catch(x => UI.toast(x.message, 'bad'));
  });
};

/* ===== issue hall tickets to a whole department in one click ===== */
Pages.issueHallTickets = async function (done) {
  const [exams, studs, tickets] = await Promise.all([API.get('/exams'), API.get('/students'), API.get('/hall-tickets')]);
  let cur = null, todo = [];
  const m = UI.modal({
    title: 'Issue hall tickets', okText: 'Issue tickets',
    body: '<div class="form"><div class="full"><label>Exam</label><select id="htExam"><option value="">Select…</option>' +
      exams.map(e => '<option value="' + e.id + '">' + UI.esc(e.name + ' – ' + (e.subject ? e.subject.name : '') + ' (' + UI.fmtDate(e.examDate) + ')') + '</option>').join('') + '</select></div>' +
      '<div><label>Seat prefix</label><input id="htPre" value="S" maxlength="5"></div><div><label>Hall / room</label><input id="htHall" placeholder="R-101" maxlength="40"></div></div><p id="htInfo" class="muted" style="margin:12px 0 0"></p>',
    onOk: async () => {
      if (!cur) throw new Error('Choose an exam first');
      if (!todo.length) throw new Error('Every student of this department already has a ticket for this exam');
      const pre = m.el.querySelector('#htPre').value.trim() || 'S', hall = m.el.querySelector('#htHall').value.trim() || null;
      const base = tickets.filter(t => t.exam && t.exam.id === cur.id).length;
      const today = new Date().toISOString().slice(0, 10);
      for (let i = 0; i < todo.length; i += 10) {
        await Promise.all(todo.slice(i, i + 10).map((s, j) => API.post('/hall-tickets', { student: { id: s.id }, exam: { id: cur.id }, seatNumber: pre + String(base + i + j + 1).padStart(3, '0'), hallName: hall, issuedOn: today })));
      }
      UI.toast('Issued ' + todo.length + ' hall tickets', 'ok');
      done();
    }
  });
  m.el.querySelector('#htExam').addEventListener('change', e => {
    cur = exams.find(x => x.id === Number(e.target.value)) || null;
    const info = m.el.querySelector('#htInfo');
    if (!cur) { todo = []; info.textContent = ''; return; }
    const dep = cur.subject && cur.subject.department ? cur.subject.department.id : null;
    const all = studs.filter(s => s.department && s.department.id === dep);
    const have = new Set(tickets.filter(t => t.exam && t.exam.id === cur.id).map(t => t.student.id));
    todo = all.filter(s => !have.has(s.id));
    info.textContent = all.length + ' students in this department · ' + (all.length - todo.length) + ' already have a ticket · ' + todo.length + ' will be issued.';
  });
};

/* ===== add a student / faculty / admin account (used by the Users, Students and Faculty pages) ===== */
Pages.addUser = async function (role, done) {
  const [depts, secs] = await Promise.all([API.get('/departments'), API.get('/sections')]);
  const fixed = !!role;
  role = role || 'STUDENT';
  const pretty = { STUDENT: 'student', FACULTY: 'faculty member', ADMIN: 'admin' };
  const genPw = () => {
    const a = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', n = new Uint32Array(9);
    (window.crypto || window.msCrypto).getRandomValues(n);
    return Array.from(n, x => a[x % a.length]).join('') + '@' + (10 + (n[0] % 90));
  };
  const m = UI.modal({
    title: fixed ? 'Add ' + pretty[role] : 'Add user', okText: 'Create account', wide: true,
    body: '<div class="form">' + (fixed ? '' : '<div><label>Role *</label><select id="auRole"><option>STUDENT</option><option>FACULTY</option><option>ADMIN</option></select></div>') +
      '<div><label>Full name *</label><input id="auName" maxlength="100"></div><div><label>Email *</label><input id="auEmail" type="email"></div>' +
      '<div><label>Username (optional)</label><input id="auUser" placeholder="defaults to USN / employee code"></div>' +
      '<div><label>Password * (min 8)</label><div style="display:flex;gap:6px"><input id="auPw"><button class="btn" type="button" id="auGen">Generate</button></div></div>' +
      '<div id="auIdW"><label id="auIdL">USN *</label><input id="auId"></div>' +
      '<div id="auDeptW"><label>Department *</label><select id="auDept"><option value="">Select…</option>' + depts.map(d => '<option value="' + d.id + '">' + UI.esc(d.name) + '</option>').join('') + '</select></div>' +
      '<div id="auSecW"><label>Section</label><select id="auSec"><option value="">Assign automatically</option>' + secs.map(s => '<option value="' + s.id + '">' + UI.esc(s.department.code + '-' + s.name) + '</option>').join('') + '</select></div>' +
      '<div id="auSemW"><label>Semester</label><input id="auSem" type="number" min="1" max="8" placeholder="from the section"></div>' +
      '<div><label>Phone</label><input id="auPhone" maxlength="30"></div></div>',
    onOk: async () => {
      const r = fixed ? role : m.el.querySelector('#auRole').value, g = id => m.el.querySelector('#' + id).value.trim(), idv = g('auId');
      const body = { role: r, fullName: g('auName'), email: g('auEmail'), username: g('auUser') || null, password: g('auPw'), phone: g('auPhone') || null,
        departmentId: Number(g('auDept')) || null, sectionId: Number(g('auSec')) || null, semester: Number(g('auSem')) || null,
        usn: r === 'STUDENT' ? idv : null, employeeCode: r === 'FACULTY' ? idv : null };
      if (!body.fullName || !body.email || !body.password) throw new Error('Name, email and password are required');
      if (r !== 'ADMIN' && !body.departmentId) throw new Error('Choose a department');
      if (r !== 'ADMIN' && !idv) throw new Error(r === 'FACULTY' ? 'Employee code is required' : 'USN is required');
      const created = await API.post('/admin/users', body);
      done();
      const login = created.usn || created.employeeCode || created.username;
      UI.modal({
        title: 'Account created', hideOk: true,
        body: '<div class="okmsg" style="margin-bottom:12px">' + UI.esc(created.fullName) + ' (' + UI.esc(created.role.toLowerCase()) + ') can now sign in.</div><ul class="kv"><li><span>Sign-in ID</span><b>' + UI.esc(login) + '</b></li><li><span>Email</span><b>' + UI.esc(created.email) + '</b></li><li><span>Password</span><b>' + UI.esc(body.password) + '</b></li></ul>' +
          '<p class="muted" style="margin:12px 0 0;font-size:13px">Share these details with them and ask them to change the password after the first sign-in. This password is not shown again.</p>'
      });
    }
  });
  const sync = () => {
    const r = fixed ? role : m.el.querySelector('#auRole').value, adm = r === 'ADMIN';
    m.el.querySelector('#auIdW').hidden = adm; m.el.querySelector('#auDeptW').hidden = adm;
    m.el.querySelector('#auSecW').hidden = r !== 'STUDENT'; m.el.querySelector('#auSemW').hidden = r !== 'STUDENT';
    m.el.querySelector('#auIdL').textContent = r === 'FACULTY' ? 'Employee code *' : 'USN *';
  };
  if (!fixed) m.el.querySelector('#auRole').addEventListener('change', sync);
  m.el.querySelector('#auGen').addEventListener('click', () => { m.el.querySelector('#auPw').value = genPw(); });
  m.el.querySelector('#auPw').value = genPw();
  sync();
};
Pages.addFaculty = done => Pages.addUser('FACULTY', done);
Pages.addStudent = done => Pages.addUser('STUDENT', done);
Pages.importUsers = done => Importer.open('users', done);
Pages.deleteAccount = async function (row, done) {
  const name = row.user ? row.user.fullName : 'this person';
  if (!(await UI.confirm('Delete account', 'Delete ' + name + '? This removes their sign-in and profile. Records linked to them (attendance, results, fees) must be removed first.', 'Delete'))) return;
  await API.del('/admin/users/' + row.user.id);
  UI.toast('Deleted', 'ok');
};
