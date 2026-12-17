/* ===== language (menus, headings and main labels; table columns stay in English) ===== */
const I18N = {
  hi: {
    'Dashboard': 'डैशबोर्ड', 'My profile': 'मेरी प्रोफ़ाइल', 'Users': 'उपयोगकर्ता', 'Students': 'छात्र', 'Faculty': 'शिक्षक',
    'Timetable': 'समय सारणी', 'Attendance': 'उपस्थिति', 'Attendance report': 'उपस्थिति रिपोर्ट', 'Assignments': 'असाइनमेंट', 'Study materials': 'अध्ययन सामग्री',
    'Exams': 'परीक्षाएँ', 'Results': 'परिणाम', 'Hall tickets': 'प्रवेश पत्र', 'Departments': 'विभाग', 'Courses': 'पाठ्यक्रम', 'Sections': 'अनुभाग',
    'Subjects': 'विषय', 'Classrooms': 'कक्षाएँ', 'Fees': 'शुल्क', 'Leave requests': 'छुट्टी अनुरोध', 'Announcements': 'घोषणाएँ', 'Events': 'कार्यक्रम',
    'Calendar': 'कैलेंडर', 'Notifications': 'सूचनाएँ', 'Audit log': 'ऑडिट लॉग',
    'People': 'लोग', 'Academics': 'शैक्षणिक', 'Structure': 'संरचना', 'Office': 'कार्यालय', 'Campus': 'कैंपस', 'System': 'सिस्टम',
    'Sign out': 'साइन आउट', 'Change password': 'पासवर्ड बदलें', 'Export CSV': 'CSV निर्यात', 'Print': 'प्रिंट',
    'Good morning': 'सुप्रभात', 'Good afternoon': 'नमस्कार', 'Good evening': 'शुभ संध्या',
    'Average score': 'औसत अंक', 'Fees due': 'बकाया शुल्क', 'Classes today': 'आज की कक्षाएँ', "Today's classes": 'आज की कक्षाएँ',
    'Recent announcements': 'हाल की घोषणाएँ', 'Upcoming events': 'आगामी कार्यक्रम', 'Attendance by subject': 'विषय अनुसार उपस्थिति',
    'Students per department': 'विभाग अनुसार छात्र', 'Fee collection': 'शुल्क संग्रह', 'Average result by department': 'विभाग अनुसार औसत परिणाम',
    'Marks by subject': 'विषय अनुसार अंक', 'Classes per day': 'प्रतिदिन कक्षाएँ', 'Weekly classes': 'साप्ताहिक कक्षाएँ'
  },
  kn: {
    'Dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', 'My profile': 'ನನ್ನ ಪ್ರೊಫೈಲ್', 'Users': 'ಬಳಕೆದಾರರು', 'Students': 'ವಿದ್ಯಾರ್ಥಿಗಳು', 'Faculty': 'ಬೋಧಕರು',
    'Timetable': 'ವೇಳಾಪಟ್ಟಿ', 'Attendance': 'ಹಾಜರಾತಿ', 'Attendance report': 'ಹಾಜರಾತಿ ವರದಿ', 'Assignments': 'ನಿಯೋಜನೆಗಳು', 'Study materials': 'ಅಧ್ಯಯನ ಸಾಮಗ್ರಿ',
    'Exams': 'ಪರೀಕ್ಷೆಗಳು', 'Results': 'ಫಲಿತಾಂಶಗಳು', 'Hall tickets': 'ಹಾಲ್ ಟಿಕೆಟ್', 'Departments': 'ವಿಭಾಗಗಳು', 'Courses': 'ಕೋರ್ಸ್‌ಗಳು', 'Sections': 'ಸೆಕ್ಷನ್‌ಗಳು',
    'Subjects': 'ವಿಷಯಗಳು', 'Classrooms': 'ತರಗತಿ ಕೊಠಡಿಗಳು', 'Fees': 'ಶುಲ್ಕ', 'Leave requests': 'ರಜೆ ಅರ್ಜಿಗಳು', 'Announcements': 'ಪ್ರಕಟಣೆಗಳು', 'Events': 'ಕಾರ್ಯಕ್ರಮಗಳು',
    'Calendar': 'ಕ್ಯಾಲೆಂಡರ್', 'Notifications': 'ಅಧಿಸೂಚನೆಗಳು', 'Audit log': 'ಆಡಿಟ್ ಲಾಗ್',
    'People': 'ಜನರು', 'Academics': 'ಶೈಕ್ಷಣಿಕ', 'Structure': 'ರಚನೆ', 'Office': 'ಕಚೇರಿ', 'Campus': 'ಕ್ಯಾಂಪಸ್', 'System': 'ಸಿಸ್ಟಮ್',
    'Sign out': 'ಸೈನ್ ಔಟ್', 'Change password': 'ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ', 'Export CSV': 'CSV ರಫ್ತು', 'Print': 'ಮುದ್ರಿಸು',
    'Good morning': 'ಶುಭೋದಯ', 'Good afternoon': 'ನಮಸ್ಕಾರ', 'Good evening': 'ಶುಭ ಸಂಜೆ',
    'Average score': 'ಸರಾಸರಿ ಅಂಕ', 'Fees due': 'ಬಾಕಿ ಶುಲ್ಕ', 'Classes today': 'ಇಂದಿನ ತರಗತಿಗಳು', "Today's classes": 'ಇಂದಿನ ತರಗತಿಗಳು',
    'Recent announcements': 'ಇತ್ತೀಚಿನ ಪ್ರಕಟಣೆಗಳು', 'Upcoming events': 'ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮಗಳು', 'Attendance by subject': 'ವಿಷಯವಾರು ಹಾಜರಾತಿ',
    'Students per department': 'ವಿಭಾಗವಾರು ವಿದ್ಯಾರ್ಥಿಗಳು', 'Fee collection': 'ಶುಲ್ಕ ಸಂಗ್ರಹ', 'Average result by department': 'ವಿಭಾಗವಾರು ಸರಾಸರಿ ಫಲಿತಾಂಶ',
    'Marks by subject': 'ವಿಷಯವಾರು ಅಂಕಗಳು', 'Classes per day': 'ದಿನದ ತರಗತಿಗಳು', 'Weekly classes': 'ವಾರದ ತರಗತಿಗಳು'
  }
};
const LANG = (() => { try { return localStorage.getItem('cd_lang') || 'en'; } catch (e) { return 'en'; } })();
const L = s => (I18N[LANG] && I18N[LANG][s]) || s;

/* ===== export / print ===== */
const Export = {
  cell: (c, r) => { const v = c.v(r); return v == null || v === 'undefined' ? '' : String(v); },
  csv(rows, cols, title) {
    const safe = x => { x = String(x); if (/^[=+\-@]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };   // also blocks spreadsheet formula injection
    const lines = [cols.map(c => safe(c.l)).join(',')].concat(rows.map(r => cols.map(c => safe(Export.cell(c, r))).join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    UI.toast('Exported ' + rows.length + ' rows (opens in Excel)', 'ok');
  },
  show(html) {
    let a = document.getElementById('printArea');
    if (!a) { a = document.createElement('div'); a.id = 'printArea'; document.body.appendChild(a); }
    a.innerHTML = html;
    const done = () => { a.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  },
  print(title, cols, rows) {
    Export.show('<h2 style="display:flex;align-items:center;gap:10px">' + Brand.img(30) + 'CollegeDesk – ' + UI.esc(title) + '</h2><p>' + new Date().toLocaleString('en-IN') + ' · ' + rows.length + ' rows</p><table><thead><tr>' +
      cols.map(c => '<th>' + UI.esc(c.l) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(r => '<tr>' + cols.map(c => '<td>' + UI.esc(Export.cell(c, r)) + '</td>').join('') + '</tr>').join('') + '</tbody></table>');
  },
  kv: pairs => '<table class="kvt">' + pairs.map(p => '<tr><th style="width:38%">' + UI.esc(p[0]) + '</th><td>' + UI.esc(p[1] ?? '') + '</td></tr>').join('') + '</table>',
  hallTicket(r) {
    Export.show('<div class="ticket"><div class="t-head"><b style="display:flex;align-items:center;gap:8px">' + Brand.img(28) + 'CollegeDesk</b><span>HALL TICKET</span></div>' + Export.kv([
      ['Student', r.student && r.student.user ? r.student.user.fullName : ''], ['USN', r.student && r.student.usn],
      ['Department', r.student && r.student.department ? r.student.department.name : ''],
      ['Exam', r.exam ? r.exam.name : ''], ['Subject', r.exam && r.exam.subject ? r.exam.subject.name : ''],
      ['Exam date', UI.fmtDate(r.exam && r.exam.examDate)], ['Seat number', r.seatNumber], ['Hall', r.hallName]]) +
      '<p class="note">Carry this hall ticket and your college ID card. Mobile phones are not allowed in the examination hall.</p></div>');
  },
  receipt(f) {
    Export.show('<div class="ticket"><div class="t-head"><b style="display:flex;align-items:center;gap:8px">' + Brand.img(28) + 'CollegeDesk</b><span>FEE RECEIPT</span></div>' + Export.kv([
      ['Student', f.student && f.student.user ? f.student.user.fullName : ''], ['USN', f.student && f.student.usn], ['Fee', f.feeType],
      ['Amount', UI.money(f.amount)], ['Paid on', UI.fmtDate(f.paymentDate)], ['Reference', f.reference], ['Status', f.status]]) +
      '<p class="note">This is a computer-generated receipt.</p></div>');
  }
};

/* ===== charts (plain SVG, no library) ===== */
const Charts = {
  columns(items, o) {
    o = o || {};
    if (!items.length) return '<div class="empty" style="padding:20px">No data yet</div>';
    const h = 150, w = 54, gap = 14, fmt = o.fmt || (v => v), max = Math.max(1, ...items.map(i => i.value));
    const W = items.length * (w + gap) + gap;
    let s = '<svg viewBox="0 0 ' + W + ' ' + (h + 44) + '" role="img" aria-label="Bar chart">';
    items.forEach((it, i) => {
      const bh = Math.max(2, Math.round(it.value / max * h)), x = gap + i * (w + gap);
      s += '<rect x="' + x + '" y="' + (h - bh + 18) + '" width="' + w + '" height="' + bh + '" rx="6" style="fill:var(--brand)"/>' +
           '<text x="' + (x + w / 2) + '" y="' + (h - bh + 12) + '" text-anchor="middle" font-size="11" font-weight="600">' + UI.esc(fmt(it.value)) + '</text>' +
           '<text x="' + (x + w / 2) + '" y="' + (h + 34) + '" text-anchor="middle" font-size="11">' + UI.esc(it.label) + '</text>';
    });
    return s + '</svg>';
  },
  donut(parts) {
    const total = parts.reduce((s, p) => s + p.value, 0);
    if (!total) return '<div class="empty" style="padding:20px">No data yet</div>';
    let off = 25, s = '<svg viewBox="0 0 42 42" style="max-width:190px;margin:0 auto" role="img" aria-label="Donut chart"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--track)" stroke-width="6"/>';
    parts.forEach(p => {
      const pct = p.value * 100 / total;
      s += '<circle cx="21" cy="21" r="15.9155" fill="none" stroke="' + p.color + '" stroke-width="6" stroke-dasharray="' + pct + ' ' + (100 - pct) + '" stroke-dashoffset="' + off + '"/>';
      off -= pct;
    });
    s += '<text x="21" y="22.5" text-anchor="middle" font-size="6" font-weight="700">' + Math.round(parts[0].value * 100 / total) + '%</text></svg>';
    return s + '<div class="legend">' + parts.map(p => '<span><i style="background:' + p.color + '"></i>' + UI.esc(p.label) + '</span>').join('') + '</div>';
  }
};

const fmtSize = n => n == null ? '' : n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
const loadScript = src => new Promise((res, rej) => {
  if (document.querySelector('script[src="' + src + '"]')) return res();
  const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load the payment window. Check your internet connection.'));
  document.head.appendChild(s);
});

/* ===== profile ===== */
Pages.profile = async function (root) {
  const me = await API.get('/auth/me');
  window.ME = me; if (window.paintUser) window.paintUser();
  const row = (k, v) => (v || v === 0) ? '<li><span>' + UI.esc(k) + '</span><b>' + UI.esc(v) + '</b></li>' : '';
  root.innerHTML = '<div class="grid g2"><div class="card"><h3>Account</h3><ul class="kv">' + row('Name', me.fullName) + row('Username', me.username) + row('Email', me.email) + row('Role', me.role) +
    row('USN', me.usn) + row('Employee code', me.employeeCode) + row('Department', me.departmentName) + row('Section', me.sectionName) + row('Semester', me.semester) + row('Phone', me.phone) + '</ul></div>' +
    '<div class="card"><h3>Edit profile</h3><form id="pf" class="form" novalidate><div class="full"><label>Full name</label><input id="pfName" maxlength="100" value="' + UI.esc(me.fullName) + '"></div>' +
    '<div class="full"><label>Phone</label><input id="pfPhone" maxlength="30" value="' + UI.esc(me.phone || '') + '"></div><div class="err" id="pfErr" hidden></div>' +
    '<div class="full"><button class="btn primary">Save changes</button></div></form><p class="muted" style="margin:12px 0 0;font-size:13px">Email and ID can only be changed by an administrator.</p></div></div>';
  $q('#pf', root).addEventListener('submit', async e => {
    e.preventDefault();
    const err = $q('#pfErr', root); err.hidden = true;
    try {
      await API.put('/auth/profile', { fullName: $q('#pfName', root).value.trim(), phone: $q('#pfPhone', root).value.trim() || null });
      UI.toast('Profile updated', 'ok');
      await Pages.profile(root);
    } catch (ex) { err.textContent = ex.message; err.hidden = false; }
  });
};

/* ===== study materials (faculty upload, students download their department's material) ===== */
Pages.materials = async function (root) {
  const me = window.ME, canW = ['ADMIN', 'FACULTY'].includes(me.role), staff = me.role !== 'STUDENT';
  const [all, deps] = await Promise.all([API.get('/materials'), staff ? API.get('/departments') : Promise.resolve([])]);
  const relevant = m => staff || !m.subject || !m.subject.department || m.subject.department.id === me.departmentId;
  let rows = all.filter(relevant), q = '', dept = '', sub = '';
  root.innerHTML = '<div class="toolbar"><input class="search" id="mq" placeholder="Search materials…" aria-label="Search">' +
    (staff ? '<select id="mDept" style="width:auto"><option value="">All departments</option>' + deps.map(d => '<option value="' + d.id + '">' + UI.esc(d.name) + '</option>').join('') + '</select>' : '') +
    '<select id="mSub" style="width:auto"></select><span class="sp"></span>' +
    (canW ? '<button class="btn primary" id="mAdd">' + UI.icon('upload') + ' Upload material</button>' : '') + '</div><div id="tbl"></div>';
  const fillSubjects = () => {
    const seen = {}; rows.forEach(m => { if (m.subject) seen[m.subject.id] = m.subject.code + ' – ' + m.subject.name; });
    $q('#mSub', root).innerHTML = '<option value="">All subjects</option>' + (rows.some(m => !m.subject) ? '<option value="0">General</option>' : '') +
      Object.keys(seen).map(k => '<option value="' + k + '"' + (k === sub ? ' selected' : '') + '>' + UI.esc(seen[k]) + '</option>').join('');
  };
  const draw = () => {
    const list = rows.filter(m => (!q || (m.title + ' ' + (m.subject ? m.subject.name : '') + ' ' + m.originalName).toLowerCase().includes(q)) &&
      (!dept || (m.subject && m.subject.department && String(m.subject.department.id) === dept)) &&
      (!sub || (sub === '0' ? !m.subject : (m.subject && String(m.subject.id) === sub))));
    const empty = !rows.length ? (staff ? 'No study materials yet. Use "Upload material" to share notes with students.' : 'Your faculty have not uploaded any study material for your department yet.') : 'No materials match your filters.';
    $q('#tbl', root).innerHTML = list.length ? '<div class="tbl-wrap"><table><thead><tr><th>Title</th><th>Subject</th>' + (staff ? '<th>Department</th>' : '') + '<th>File</th><th>Uploaded by</th><th>Date</th><th></th></tr></thead><tbody>' +
      list.map(m => '<tr><td>' + UI.esc(m.title) + '</td><td>' + UI.esc(m.subject ? m.subject.name : 'General') + '</td>' + (staff ? '<td>' + UI.esc(m.subject && m.subject.department ? m.subject.department.code : '—') + '</td>' : '') +
        '<td>' + UI.esc(m.originalName) + ' <span class="muted">(' + fmtSize(m.size) + ')</span></td><td>' + UI.esc(m.uploadedBy ? m.uploadedBy.fullName : '—') + '</td><td>' + UI.fmtDate(m.uploadedAt) +
        '</td><td class="act"><button class="btn sm" data-a="dl" data-id="' + m.id + '">' + UI.icon('download') + ' Download</button>' +
        (canW && (me.role === 'ADMIN' || (m.uploadedBy && m.uploadedBy.id === me.id)) ? '<button class="btn sm danger" data-a="del" data-id="' + m.id + '" aria-label="Delete">' + UI.icon('trash') + '</button>' : '') + '</td></tr>').join('') +
      '</tbody></table></div>' : '<div class="tbl-wrap"><div class="empty">' + UI.esc(empty) + '</div></div>';
  };
  const load = async () => { rows = (await API.get('/materials')).filter(relevant); fillSubjects(); draw(); };
  $q('#mq', root).addEventListener('input', e => { q = e.target.value.toLowerCase(); draw(); });
  if (staff) $q('#mDept', root).addEventListener('change', e => { dept = e.target.value; draw(); });
  $q('#mSub', root).addEventListener('change', e => { sub = e.target.value; draw(); });
  $q('#tbl', root).addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const m = rows.find(x => String(x.id) === b.dataset.id); if (!m) return;
    try {
      if (b.dataset.a === 'dl') await API.download('/materials/' + m.id + '/download', m.originalName);
      else if (b.dataset.a === 'del' && await UI.confirm('Delete material', 'Delete "' + m.title + '"?', 'Delete')) { await API.del('/materials/' + m.id); UI.toast('Deleted', 'ok'); await load(); }
    } catch (ex) { UI.toast(ex.message, 'bad'); }
  });
  const add = $q('#mAdd', root);
  if (add) add.addEventListener('click', async () => {
    const subs = await API.get('/subjects');
    UI.modal({
      title: 'Upload study material', okText: 'Upload',
      body: '<div class="form"><div class="full"><label>Title *</label><input id="mtTitle" maxlength="200"></div><div class="full"><label>Subject</label><select id="mtSub"><option value="">General (all students)</option>' +
        subs.map(s => '<option value="' + s.id + '">' + UI.esc(s.code + ' – ' + s.name + ' (' + (s.department ? s.department.code : '') + ')') + '</option>').join('') + '</select></div>' +
        '<div class="full filebox"><label>File * (pdf, doc, docx, ppt, pptx, xls, xlsx, txt, csv, png, jpg, zip – max 10 MB)</label><input id="mtFile" type="file"></div></div>' +
        '<p class="muted" style="margin:12px 0 0;font-size:13px">Students of the subject\'s department are notified and can download it from their Study materials page.</p>',
      onOk: async () => {
        const f = $q('#mtFile').files[0], title = $q('#mtTitle').value.trim();
        if (!title || !f) throw new Error('Title and file are required');
        if (f.size > 10 * 1024 * 1024) throw new Error('File is larger than 10 MB');
        const fd = new FormData(); fd.append('title', title); if ($q('#mtSub').value) fd.append('subjectId', $q('#mtSub').value); fd.append('file', f);
        await API.upload('/materials', fd); UI.toast('Uploaded. Students have been notified.', 'ok'); await load();
      }
    });
  });
  fillSubjects();
  draw();
};

/* ===== attendance report (who is below the limit) ===== */
Pages.attReport = async function (root) {
  const [att, studs, secs, subs, deps] = await Promise.all([API.get('/attendance'), API.get('/students'), API.get('/sections'), API.get('/subjects'), API.get('/departments')]);
  root.innerHTML = '<div class="toolbar"><select id="arDept" style="width:auto"><option value="">All departments</option>' + deps.map(d => '<option value="' + d.id + '">' + UI.esc(d.name) + '</option>').join('') + '</select><select id="arSec" style="width:auto"><option value="">All sections</option>' + secs.map(s => '<option value="' + s.id + '">' + UI.esc(s.department.code + '-' + s.name) + '</option>').join('') + '</select>' +
    '<select id="arSub" style="width:auto"><option value="">All subjects</option>' + subs.map(s => '<option value="' + s.id + '">' + UI.esc(s.code + ' – ' + s.name) + '</option>').join('') + '</select>' +
    '<label style="margin:0;display:flex;align-items:center;gap:6px">Minimum % <input id="arThr" type="number" min="1" max="100" value="75" style="width:80px"></label><span class="sp"></span>' +
    '<button class="btn" id="arExp">' + UI.icon('download') + ' ' + UI.esc(L('Export CSV')) + '</button><button class="btn" id="arPrt">' + UI.icon('print') + ' ' + UI.esc(L('Print')) + '</button></div><div id="rep"></div>';
  const cols = [{ l: 'USN', v: r => r.usn }, { l: 'Name', v: r => r.name }, { l: 'Section', v: r => r.section }, { l: 'Classes', v: r => r.total }, { l: 'Present', v: r => r.present },
                { l: 'Attendance %', v: r => r.pct == null ? '' : r.pct + '%' }, { l: 'Status', v: r => r.status }];
  let rows = [];
  const calc = () => {
    const dep = Number($q('#arDept', root).value) || 0, sec = Number($q('#arSec', root).value) || 0, sub = Number($q('#arSub', root).value) || 0, thr = Number($q('#arThr', root).value) || 75;
    const by = {};
    att.forEach(a => { if (sub && a.subject.id !== sub) return; const x = by[a.student.id] = by[a.student.id] || [0, 0]; x[1]++; if (a.present) x[0]++; });
    rows = studs.filter(s => (!dep || (s.department && s.department.id === dep)) && (!sec || (s.section && s.section.id === sec))).map(s => {
      const [p, t] = by[s.id] || [0, 0], pct = t ? Math.round(p * 100 / t) : null;
      return { usn: s.usn, name: s.user.fullName, section: s.section ? s.department.code + '-' + s.section.name : '', total: t, present: p, pct, status: pct == null ? 'No data' : pct < thr ? 'Below ' + thr + '%' : 'OK' };
    }).sort((a, b) => (a.pct == null ? 101 : a.pct) - (b.pct == null ? 101 : b.pct));
    const low = rows.filter(r => r.pct != null && r.pct < thr).length;
    $q('#rep', root).innerHTML = '<div class="grid g4" style="margin-bottom:14px">' + stat('Students', rows.length, '') + stat('Below ' + thr + '%', low, 'need attention', null, low > 0) + stat('Meeting the minimum', rows.filter(r => r.pct != null && r.pct >= thr).length, '') + '</div>' +
      '<div class="tbl-wrap"><table><thead><tr>' + cols.map(c => '<th>' + UI.esc(c.l) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + cols.map(c => {
        const v = Export.cell(c, r);
        return c.l === 'Status' ? '<td><span class="badge ' + (r.pct == null ? 'gray' : r.pct < thr ? 'bad' : 'ok') + '">' + UI.esc(v) + '</span></td>' : '<td>' + UI.esc(v) + '</td>';
      }).join('') + '</tr>').join('') + '</tbody></table></div>';
  };
  ['#arDept', '#arSec', '#arSub', '#arThr'].forEach(id => $q(id, root).addEventListener('input', calc));
  $q('#arExp', root).addEventListener('click', () => Export.csv(rows, cols, 'attendance-report'));
  $q('#arPrt', root).addEventListener('click', () => Export.print('Attendance report', cols, rows));
  calc();
};

/* ===== bulk marks entry ===== */
Pages.bulkMarks = async function (done) {
  const [exams, studs, results] = await Promise.all([API.get('/exams'), API.get('/students'), API.get('/exam-results')]);
  let cur = null, existing = {};
  UI.modal({
    title: 'Enter marks for a whole class', okText: 'Save marks', wide: true,
    body: '<div class="form"><div class="full"><label>Exam</label><select id="bmExam"><option value="">Select…</option>' +
      exams.map(e => '<option value="' + e.id + '">' + UI.esc(e.name + ' – ' + (e.subject ? e.subject.name : '')) + '</option>').join('') + '</select></div></div><div id="bmList" style="margin-top:16px"></div>',
    onOk: async () => {
      if (!cur) throw new Error('Choose an exam first');
      const max = cur.maxMarks || 100, jobs = [];
      for (const inp of document.querySelectorAll('#bmList input[data-s]')) {
        if (inp.value === '') continue;
        const marks = Number(inp.value);
        if (isNaN(marks) || marks < 0 || marks > max) throw new Error('Marks must be between 0 and ' + max + ' (check ' + inp.dataset.u + ')');
        const ex = existing[inp.dataset.s];
        if (ex && Number(ex.marks) === marks) continue;
        jobs.push(ex ? API.put('/exam-results/' + ex.id, { ...slim(ex), marks }) : API.post('/exam-results', { exam: { id: cur.id }, student: { id: Number(inp.dataset.s) }, marks }));
      }
      if (!jobs.length) throw new Error('Nothing to save');
      await Promise.all(jobs);
      UI.toast('Saved marks for ' + jobs.length + ' students', 'ok');
      done();
    }
  });
  $q('#bmExam').addEventListener('change', e => {
    cur = exams.find(x => x.id === Number(e.target.value)) || null;
    existing = {};
    if (!cur) { $q('#bmList').innerHTML = ''; return; }
    results.filter(r => r.exam && r.exam.id === cur.id).forEach(r => { existing[r.student.id] = r; });
    const dep = cur.subject && cur.subject.department ? cur.subject.department.id : null;
    const list = studs.filter(s => s.department && s.department.id === dep).sort((a, b) => a.usn.localeCompare(b.usn));
    $q('#bmList').innerHTML = list.length ? '<p class="muted" style="margin:0 0 8px">Maximum marks: ' + (cur.maxMarks || 100) + '. Leave a box empty to skip a student.</p><div class="tbl-wrap" style="max-height:320px;overflow:auto"><table><thead><tr><th>USN</th><th>Name</th><th style="width:130px">Marks</th></tr></thead><tbody>' +
      list.map(s => '<tr><td>' + UI.esc(s.usn) + '</td><td>' + UI.esc(s.user.fullName) + '</td><td><input type="number" step="any" min="0" max="' + (cur.maxMarks || 100) + '" data-s="' + s.id + '" data-u="' + UI.esc(s.usn) + '" value="' +
        (existing[s.id] ? existing[s.id].marks : '') + '"></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">No students found for this exam.</div>';
  });
};

Pages.markAllRead = async function (done) {
  await API.patch('/notifications/read-all');
  UI.toast('All notifications marked as read', 'ok');
  done();
};

/* ===== online fee payment ===== */
Pages.payFee = async function (fee, done) {
  const o = await API.post('/payments/create-order', { feeId: fee.id });
  const verify = async (orderId, paymentId, signature) => {
    await API.post('/payments/verify', { feeId: fee.id, orderId, paymentId, signature });
    UI.toast('Payment successful', 'ok');
    done();
  };
  if (o.mode === 'demo') {
    UI.modal({
      title: 'Simulated payment (demo mode)', okText: 'Pay ' + UI.money(fee.amount),
      body: '<p style="margin:0 0 8px">This is a <b>demo</b> checkout. No real money moves.</p><p style="margin:0" class="muted">' + UI.esc(fee.feeType) + ' · ' + UI.money(fee.amount) + '</p>',
      onOk: () => verify(o.orderId, 'demo_pay_' + Date.now(), 'demo')
    });
    return;
  }
  await loadScript('https://checkout.razorpay.com/v1/checkout.js');
  new window.Razorpay({
    key: o.key, amount: o.amount, currency: o.currency, name: 'CollegeDesk', description: fee.feeType, order_id: o.orderId,
    handler: r => verify(r.razorpay_order_id, r.razorpay_payment_id, r.razorpay_signature).catch(e => UI.toast(e.message, 'bad')),
    theme: { color: '#0284C7' }
  }).open();
};

/* ===== assignment submissions ===== */
Pages.submitWork = async function (a, done) {
  const mine = (await API.get('/submissions?assignmentId=' + a.id))[0];
  const info = mine ? '<div class="okmsg" style="margin-bottom:12px">Submitted "' + UI.esc(mine.originalName) + '" on ' + UI.fmtDate(mine.submittedAt) +
    (mine.marks != null ? ' · Marks: <b>' + mine.marks + '</b>' + (a.maxMarks ? ' / ' + a.maxMarks : '') : ' · not graded yet') + (mine.feedback ? '<br>Feedback: ' + UI.esc(mine.feedback) : '') + '</div>' : '';
  UI.modal({
    title: 'Submit: ' + a.title, okText: mine ? 'Replace file' : 'Upload',
    body: info + '<div class="filebox"><label>Your file (pdf, doc, docx, ppt, pptx, xls, xlsx, txt, csv, png, jpg, zip – max 10 MB)</label><input id="swFile" type="file"></div>' +
      (mine ? '<p class="muted" style="margin:10px 0 0;font-size:13px">Uploading again replaces your earlier file.</p>' : ''),
    onOk: async () => {
      const f = $q('#swFile').files[0];
      if (!f) throw new Error('Choose a file first');
      if (f.size > 10 * 1024 * 1024) throw new Error('File is larger than 10 MB');
      const fd = new FormData(); fd.append('assignmentId', a.id); fd.append('file', f);
      await API.upload('/submissions', fd);
      UI.toast('Submitted', 'ok');
      done();
    }
  });
};

Pages.viewSubmissions = async function (a) {
  const list = await API.get('/submissions?assignmentId=' + a.id);
  const m = UI.modal({
    title: 'Submissions: ' + a.title, wide: true, hideOk: true,
    body: list.length ? '<div class="tbl-wrap"><table><thead><tr><th>USN</th><th>Student</th><th>File</th><th>Submitted</th><th style="width:90px">Marks' + (a.maxMarks ? ' /' + a.maxMarks : '') + '</th><th>Feedback</th><th></th></tr></thead><tbody>' +
      list.map(s => '<tr><td>' + UI.esc(s.student.usn) + '</td><td>' + UI.esc(s.student.user ? s.student.user.fullName : '') + '</td><td>' + UI.esc(s.originalName) + ' <span class="muted">(' + fmtSize(s.size) + ')</span></td><td>' + UI.fmtDate(s.submittedAt) + '</td>' +
        '<td><input type="number" step="any" min="0"' + (a.maxMarks ? ' max="' + a.maxMarks + '"' : '') + ' data-m="' + s.id + '" value="' + (s.marks == null ? '' : s.marks) + '"></td>' +
        '<td><input data-f="' + s.id + '" maxlength="500" value="' + UI.esc(s.feedback || '') + '"></td>' +
        '<td class="act"><button class="btn sm" data-dl="' + s.id + '">' + UI.icon('download') + '</button><button class="btn sm primary" data-save="' + s.id + '">Save</button></td></tr>').join('') + '</tbody></table></div>'
      : '<div class="empty">No submissions yet.</div>'
  });
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    try {
      if (b.dataset.dl) { const s = list.find(x => String(x.id) === b.dataset.dl); await API.download('/submissions/' + s.id + '/download', s.originalName); }
      else if (b.dataset.save) {
        const id = b.dataset.save, marks = m.el.querySelector('[data-m="' + id + '"]').value, fb = m.el.querySelector('[data-f="' + id + '"]').value.trim();
        if (marks === '') throw new Error('Enter marks first');
        await API.put('/submissions/' + id + '/grade?marks=' + encodeURIComponent(marks) + (fb ? '&feedback=' + encodeURIComponent(fb) : ''));
        UI.toast('Saved', 'ok');
      }
    } catch (ex) { UI.toast(ex.message, 'bad'); }
  });
};

/* ===== weekly timetable grid (list view = the searchable table) ===== */
Pages.timetable = async function (root) {
  const me = window.ME;
  let mode = 'grid', secId = '';
  root.innerHTML = '<div class="toolbar"><div class="seg"><button data-m="grid" class="on">Weekly view</button><button data-m="list">List view</button></div><span id="ttSel"></span></div><div id="ttBody"></div>';
  const body = $q('#ttBody', root), sel = $q('#ttSel', root);
  const hhmm = t => String(t || '').slice(0, 5);

  async function grid() {
    sel.innerHTML = '';
    const [all, secs] = await Promise.all([API.get('/timetable'), me.role === 'ADMIN' ? API.get('/sections') : Promise.resolve([])]);
    let rows = all, note = '';
    if (me.role === 'STUDENT') {
      rows = all.filter(r => r.section && r.section.id === me.sectionId);
      if (!me.sectionId) note = 'You have not been assigned to a section yet. Please contact the administrator.';
    } else if (me.role === 'FACULTY') rows = all.filter(r => r.faculty && r.faculty.id === me.facultyId);
    else {
      if (!secId && secs.length) secId = String(secs[0].id);
      sel.innerHTML = '<select id="ttSec" style="width:auto">' + secs.map(s => '<option value="' + s.id + '"' + (String(s.id) === secId ? ' selected' : '') + '>' + UI.esc(s.department.code + '-' + s.name) + '</option>').join('') + '</select>';
      $q('#ttSec', root).addEventListener('change', e => { secId = e.target.value; grid().catch(x => UI.toast(x.message, 'bad')); });
      rows = all.filter(r => r.section && String(r.section.id) === secId);
    }
    if (!rows.length) { body.innerHTML = '<div class="tbl-wrap"><div class="empty">' + UI.esc(note || 'No timetable entries found.') + '</div></div>'; return; }
    const slots = [...new Set(rows.map(r => r.startTime + '|' + r.endTime))].sort();
    const todayIx = (new Date().getDay() + 6) % 7;
    const sub = r => me.role === 'FACULTY' ? (r.section ? r.section.department.code + '-' + r.section.name : '') : (r.faculty && r.faculty.user ? r.faculty.user.fullName : '');
    body.innerHTML = '<div class="tbl-wrap"><table class="tt"><thead><tr><th>Day</th>' + slots.map(s => { const [a, b] = s.split('|'); return '<th>' + hhmm(a) + ' – ' + hhmm(b) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      DAYS.map((d, i) => '<tr class="' + (i === todayIx ? 'today' : '') + '"><th>' + UI.esc(d.charAt(0) + d.slice(1).toLowerCase()) + (i === todayIx ? ' <span class="badge">Today</span>' : '') + '</th>' +
        slots.map(s => '<td>' + rows.filter(r => r.dayOfWeek === d && r.startTime + '|' + r.endTime === s)
          .map(r => '<div class="tt-c"><b>' + UI.esc(r.subject ? r.subject.name : '') + '</b><span>' + UI.esc(sub(r)) + '</span><small>Room ' + UI.esc(r.classroom ? r.classroom.roomNumber : '—') + '</small></div>').join('') + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  async function show() {
    body.innerHTML = '<div class="empty">Loading…</div>';
    try {
      if (mode === 'grid') await grid();
      else { sel.innerHTML = ''; await Pages.resource(body, 'timetable'); }
    } catch (e) { body.innerHTML = '<div class="card"><h3>Something went wrong</h3><p class="muted">' + UI.esc(e.message) + '</p></div>'; }
  }
  root.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.m;
    root.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b));
    show();
  }));
  await show();
};

/* ===== admin: faculty sign-up requests waiting for approval ===== */
Pages.approvals = async function (root) {
  root.innerHTML = '<p class="muted" style="margin:0 0 14px">When a new faculty member signs up, the account stays locked until you approve it here. Rejecting a request deletes it.</p><div id="apr"></div>';
  const box = $q('#apr', root);
  let rows = [];
  const draw = () => {
    box.innerHTML = rows.length ? '<div class="tbl-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Employee code</th><th>Department</th><th>Requested on</th><th></th></tr></thead><tbody>' +
      rows.map(u => '<tr><td>' + UI.esc(u.fullName) + '</td><td>' + UI.esc(u.email) + '</td><td>' + UI.esc(u.employeeCode || '—') + '</td><td>' + UI.esc(u.departmentName || '—') + '</td><td>' + UI.fmtDate(u.createdAt) +
        '</td><td class="act"><button class="btn sm primary" data-a="ok" data-id="' + u.id + '">Approve</button><button class="btn sm danger" data-a="no" data-id="' + u.id + '">Reject</button></td></tr>').join('') + '</tbody></table></div>'
      : '<div class="tbl-wrap"><div class="empty">No requests are waiting for approval.</div></div>';
  };
  const load = async () => { rows = await API.get('/admin/users?pending=true'); draw(); if (window.refreshBell) window.refreshBell(); };
  box.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const u = rows.find(x => String(x.id) === b.dataset.id); if (!u) return;
    try {
      if (b.dataset.a === 'ok') { await API.put('/admin/users/' + u.id + '/approve'); UI.toast(u.fullName + ' approved. They can sign in now.', 'ok'); }
      else if (b.dataset.a === 'no') {
        if (!(await UI.confirm('Reject request', 'Reject and delete the sign-up request from ' + u.fullName + '?', 'Reject'))) return;
        await API.del('/admin/users/' + u.id + '/reject');
        UI.toast('Request rejected', 'ok');
      }
      await load();
    } catch (ex) { UI.toast(ex.message, 'bad'); }
  });
  await load();
};
