/* ===== CollegeDesk v3 features =====
   Reports (admin) · Calendar month view · SGPA + printable marks card · attendance-shortage alert · Help guide.
   Pure frontend: uses only the existing API. Load it after dashboard.js. */
(function () {
  const css = document.createElement('style');
  css.textContent = `
.cal-head{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}
.cal-head h3{margin:0 8px;min-width:150px;text-align:center;font-size:16px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:10px;overflow:hidden}
.cal-w{background:var(--soft);padding:6px;text-align:center;font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase}
.cal-d{background:var(--surface);min-height:92px;padding:5px;cursor:default;overflow:hidden}
.cal-d.has{cursor:pointer}.cal-d.has:hover{background:var(--soft)}
.cal-d.out{background:var(--soft);opacity:.55}
.cal-d .n{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:99px;font-size:12px;color:var(--ink2)}
.cal-d.today .n{background:var(--btnbg);color:#fff;font-weight:600}
.chip{display:block;margin-top:3px;padding:2px 6px;border-radius:6px;font-size:11.5px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--tint);color:var(--brand-d)}
.chip.HOLIDAY{background:var(--bad-bg);color:var(--bad)}.chip.EXAM{background:var(--warn-bg);color:var(--warn)}.chip.EVENT{background:var(--ok-bg);color:var(--ok)}
.more{font-size:11.5px;color:var(--muted);margin-top:3px}
.alert{border-radius:10px;padding:12px 16px;margin-bottom:16px;border:1px solid}
.alert.warn{background:var(--warn-bg);color:var(--warn);border-color:var(--line)}
.help details{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px 16px;margin-bottom:10px}
.help summary{cursor:pointer;font-weight:600}
.help ol,.help ul{margin:10px 0 0;padding-left:22px;line-height:1.75}
@media(max-width:700px){.cal-d{min-height:64px}.chip{font-size:10.5px}}`;
  document.head.appendChild(css);

  const pct = (a, b) => (b ? Math.round(a * 100 / b) : null);
  const sum = (list, f) => list.reduce((s, x) => s + Number(f(x) || 0), 0);
  const dash = v => (v == null ? '—' : v);

  // translations for the new menu items
  Object.assign(I18N.hi, { 'Reports': 'रिपोर्ट', 'Help': 'सहायता', 'Approval requests': 'अनुमोदन अनुरोध' });
  Object.assign(I18N.kn, { 'Reports': 'ವರದಿಗಳು', 'Help': 'ಸಹಾಯ', 'Approval requests': 'ಅನುಮೋದನೆ ವಿನಂತಿಗಳು' });

  /* ---------- 1. Reports (admin) ---------- */
  Pages.reports = async function (root) {
    const [deps, studs, facs, att, res, fees, subs] = await Promise.all([API.get('/departments'), API.get('/students'), API.get('/faculty'),
      API.get('/attendance'), API.get('/exam-results'), API.get('/fee-payments'), API.get('/subjects')]);
    const byStu = {};
    att.forEach(a => { if (!a.student) return; const x = byStu[a.student.id] = byStu[a.student.id] || [0, 0]; x[1]++; if (a.present) x[0]++; });
    const low = studs.filter(s => { const x = byStu[s.id]; return x && x[1] >= 3 && x[0] * 100 / x[1] < 75; });
    const rows = deps.map(d => {
      const ds = studs.filter(s => s.department && s.department.id === d.id), ids = new Set(ds.map(s => s.id));
      let p = 0, t = 0; ds.forEach(s => { const x = byStu[s.id]; if (x) { p += x[0]; t += x[1]; } });
      const r = res.filter(x => x.student && ids.has(x.student.id)), f = fees.filter(x => x.student && ids.has(x.student.id));
      const total = sum(f, x => x.amount), paid = sum(f.filter(x => x.status === 'PAID'), x => x.amount);
      return { code: d.code, name: d.name, students: ds.length, faculty: facs.filter(x => x.department && x.department.id === d.id).length,
        subjects: subs.filter(x => x.department && x.department.id === d.id).length, att: pct(p, t), marks: pct(sum(r, x => x.marks), sum(r, x => x.exam && x.exam.maxMarks)),
        collected: paid, pending: total - paid, low: low.filter(s => s.department && s.department.id === d.id).length };
    });
    const cols = [{ l: 'Department', v: r => r.code + ' – ' + r.name }, { l: 'Students', v: r => r.students }, { l: 'Faculty', v: r => r.faculty }, { l: 'Subjects', v: r => r.subjects },
      { l: 'Avg attendance %', v: r => dash(r.att) }, { l: 'Avg marks %', v: r => dash(r.marks) }, { l: 'Fees collected', v: r => UI.money(r.collected) },
      { l: 'Fees pending', v: r => UI.money(r.pending) }, { l: 'Students below 75%', v: r => r.low }];
    const collected = sum(rows, r => r.collected), pending = sum(rows, r => r.pending);
    const lowRows = low.map(s => { const x = byStu[s.id]; return { usn: s.usn, name: s.user ? s.user.fullName : '', dept: s.department ? s.department.code : '', pct: Math.round(x[0] * 100 / x[1]), classes: x[1] }; }).sort((a, b) => a.pct - b.pct);
    const lowCols = [{ l: 'USN', v: r => r.usn }, { l: 'Name', v: r => r.name }, { l: 'Department', v: r => r.dept }, { l: 'Classes', v: r => r.classes }, { l: 'Attendance %', v: r => r.pct + '%' }];
    const withAtt = rows.filter(r => r.att != null), withMarks = rows.filter(r => r.marks != null);
    root.innerHTML = '<div class="grid g4" style="margin-bottom:16px">' + stat('Students', sum(rows, r => r.students), rows.length + ' departments') + stat('Faculty', sum(rows, r => r.faculty), '') +
      stat('Fees collected', UI.money(collected), collected + pending ? pct(collected, collected + pending) + '% of billed' : '') + stat('Below 75% attendance', low.length, 'students at risk', '#/attendance-report', low.length > 0) + '</div>' +
      '<div class="grid g2"><div class="card chart"><h3>Average attendance by department</h3>' + Charts.columns(withAtt.map(r => ({ label: r.code, value: r.att })), { fmt: v => v + '%' }) + '</div>' +
      '<div class="card chart"><h3>Average marks by department</h3>' + Charts.columns(withMarks.map(r => ({ label: r.code, value: r.marks })), { fmt: v => v + '%' }) + '</div>' +
      '<div class="card chart"><h3>Fee collection</h3>' + Charts.donut([{ label: 'Collected ' + UI.money(collected), value: collected, color: '#16A34A' }, { label: 'Pending ' + UI.money(pending), value: pending, color: '#D97706' }]) + '</div>' +
      '<div class="card"><h3>Lowest attendance</h3>' + (lowRows.length ? '<div class="tbl-wrap" style="max-height:240px;overflow:auto"><table><thead><tr>' + lowCols.map(c => '<th>' + c.l + '</th>').join('') + '</tr></thead><tbody>' +
        lowRows.slice(0, 15).map(r => '<tr>' + lowCols.map(c => '<td>' + UI.esc(Export.cell(c, r)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '<div class="empty" style="padding:20px">No student is below 75%.</div>') + '</div></div>' +
      '<div class="toolbar" style="margin:16px 0 10px"><h3 style="margin:0">Department summary</h3><span class="sp"></span><button class="btn" id="rpExp">' + UI.icon('download') + ' ' + UI.esc(L('Export CSV')) + '</button><button class="btn" id="rpPrt">' + UI.icon('print') + ' ' + UI.esc(L('Print')) + '</button></div>' +
      '<div class="tbl-wrap"><table><thead><tr>' + cols.map(c => '<th>' + UI.esc(c.l) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(r => '<tr>' + cols.map(c => '<td>' + UI.esc(Export.cell(c, r)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    $q('#rpExp', root).addEventListener('click', () => Export.csv(rows, cols, 'department-report'));
    $q('#rpPrt', root).addEventListener('click', () => Export.print('Department report', cols, rows));
  };

  /* ---------- 2. Calendar month view ---------- */
  Pages.calendar = async function (root) {
    const me = window.ME;
    let mode = 'month', cur = new Date(); cur.setDate(1);
    root.innerHTML = '<div class="toolbar"><div class="seg"><button data-m="month" class="on">Month view</button><button data-m="list">List view</button></div></div><div id="calBody"></div>';
    const body = $q('#calBody', root);
    const [cal, events, exams] = await Promise.all([API.get('/calendar'), API.get('/events'), API.get('/exams')]);
    const myExams = me.role === 'STUDENT' ? exams.filter(e => e.subject && e.subject.department && e.subject.department.id === me.departmentId) : exams;
    const items = [].concat(cal.map(c => ({ date: c.entryDate, title: c.title, type: c.entryType || 'ACADEMIC' })),
      events.map(e => ({ date: e.eventDate, title: e.title, type: 'EVENT' })),
      myExams.map(e => ({ date: e.examDate, title: (e.name || 'Exam') + (e.subject ? ' – ' + e.subject.name : ''), type: 'EXAM' }))).filter(i => i.date);
    const key = (y, m, d) => y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const forDay = k => items.filter(i => i.date === k);
    const now = new Date(), todayKey = key(now.getFullYear(), now.getMonth(), now.getDate());

    function month() {
      const y = cur.getFullYear(), m = cur.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), total = Math.ceil((lead + days) / 7) * 7;
      let cells = '';
      for (let i = 0; i < total; i++) {
        const d = i - lead + 1, inMonth = d >= 1 && d <= days, dt = new Date(y, m, d), k = key(dt.getFullYear(), dt.getMonth(), dt.getDate()), its = inMonth ? forDay(k) : [];
        cells += '<div class="cal-d' + (inMonth ? '' : ' out') + (k === todayKey ? ' today' : '') + (its.length ? ' has' : '') + '" data-k="' + k + '"><span class="n">' + dt.getDate() + '</span>' +
          its.slice(0, 2).map(x => '<span class="chip ' + x.type + '" title="' + UI.esc(x.title) + '">' + UI.esc(x.title) + '</span>').join('') + (its.length > 2 ? '<div class="more">+' + (its.length - 2) + ' more</div>' : '') + '</div>';
      }
      body.innerHTML = '<div class="cal-head"><button class="btn sm" data-nav="-1" aria-label="Previous month">‹</button><h3>' + UI.esc(cur.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })) +
        '</h3><button class="btn sm" data-nav="1" aria-label="Next month">›</button><button class="btn sm" data-nav="0">Today</button></div>' +
        '<div class="cal">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => '<div class="cal-w">' + w + '</div>').join('') + cells + '</div>' +
        '<div class="legend"><span><i style="background:var(--bad)"></i>Holiday</span><span><i style="background:var(--warn)"></i>Exam</span><span><i style="background:var(--ok)"></i>Event</span><span><i style="background:var(--brand)"></i>Academic</span></div>';
    }
    async function show() {
      if (mode === 'month') month();
      else { body.innerHTML = '<div class="empty">Loading…</div>'; await Pages.resource(body, 'calendar'); }
    }
    body.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]');
      if (nav) { if (nav.dataset.nav === '0') { cur = new Date(); cur.setDate(1); } else cur = new Date(cur.getFullYear(), cur.getMonth() + Number(nav.dataset.nav), 1); month(); return; }
      const c = e.target.closest('.cal-d.has');
      if (c) {
        const its = forDay(c.dataset.k);
        UI.modal({ title: UI.fmtDate(c.dataset.k), hideOk: true, body: '<ul class="list">' + its.map(x => '<li><div>' + UI.esc(x.title) + '</div><div>' + UI.badge(x.type) + '</div></li>').join('') + '</ul>' });
      }
    });
    root.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.m;
      root.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b));
      show().catch(x => UI.toast(x.message, 'bad'));
    }));
    await show();
  };

  /* ---------- 3. SGPA + printable marks card (student) ---------- */
  const GP = { 'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'F': 0 };
  const credits = r => Number((r.exam && r.exam.subject && r.exam.subject.credits) || 3);
  const sgpa = rows => {
    let pts = 0, cr = 0;
    rows.forEach(r => { const g = GP[r.grade]; if (g == null) return; pts += g * credits(r); cr += credits(r); });
    return cr ? pts / cr : null;
  };
  Sum.results = function (rows, me) {
    if (me.role !== 'STUDENT' || !rows.length) return '';
    const m = sum(rows, r => r.marks), x = sum(rows, r => r.exam && r.exam.maxMarks), pass = rows.filter(r => r.grade && r.grade !== 'F').length, g = sgpa(rows);
    return '<div class="grid g4" style="margin-bottom:14px">' + Sum.card('SGPA', g == null ? '—' : g.toFixed(2), 'out of 10, credit-weighted') + Sum.card('Average score', x ? Math.round(m * 100 / x) + '%' : '—', rows.length + ' results') +
      Sum.card('Passed', pass + ' / ' + rows.length, rows.length - pass ? (rows.length - pass) + ' to clear' : 'all clear') + '</div>';
  };
  R['exam-results'].tools = (R['exam-results'].tools || []).concat([{ label: 'Print marks card', roles: ['STUDENT'], cls: 'primary', run: 'marksCard' }]);
  Pages.marksCard = async function () {
    const me = window.ME, rows = (await API.get('/exam-results')).slice().sort((a, b) => String(a.exam && a.exam.name).localeCompare(String(b.exam && b.exam.name)));
    if (!rows.length) throw new Error('No results have been published for you yet.');
    const g = sgpa(rows);
    Export.show('<h2 style="display:flex;align-items:center;gap:10px">' + Brand.img(30) + 'CollegeDesk – Marks card</h2><p>' + new Date().toLocaleDateString('en-IN') + '</p>' +
      Export.kv([['Name', me.fullName], ['USN', me.usn], ['Department', me.departmentName], ['Section', me.sectionName], ['Semester', me.semester]]) +
      '<table style="margin-top:14px"><thead><tr><th>Subject</th><th>Exam</th><th>Credits</th><th>Marks</th><th>Max</th><th>Grade</th></tr></thead><tbody>' +
      rows.map(r => '<tr><td>' + UI.esc(r.exam && r.exam.subject ? r.exam.subject.name : '') + '</td><td>' + UI.esc(r.exam ? r.exam.name : '') + '</td><td>' + credits(r) + '</td><td>' + UI.esc(r.marks) + '</td><td>' +
        UI.esc(r.exam ? r.exam.maxMarks : '') + '</td><td>' + UI.esc(r.grade) + '</td></tr>').join('') + '</tbody></table>' +
      '<p style="margin-top:12px"><b>SGPA: ' + (g == null ? '—' : g.toFixed(2)) + ' / 10</b> (grade points: O=10, A+=9, A=8, B+=7, B=6, C=5, F=0; weighted by subject credits)</p><p>This is a computer-generated marks card.</p>');
  };

  /* ---------- 4. attendance-shortage alert on the student dashboard ---------- */
  const baseDashboard = Pages.dashboard;
  Pages.dashboard = async function (root) {
    await baseDashboard(root);
    if (window.ME.role !== 'STUDENT') return;
    try {
      const att = await API.get('/attendance'), by = {};
      att.forEach(a => { const k = a.subject ? a.subject.name : '?'; const x = by[k] = by[k] || [0, 0]; x[1]++; if (a.present) x[0]++; });
      const lowS = Object.keys(by).filter(k => by[k][1] >= 3 && by[k][0] * 100 / by[k][1] < 75).map(k => k + ' (' + Math.round(by[k][0] * 100 / by[k][1]) + '%)');
      if (lowS.length && root.firstElementChild) root.firstElementChild.insertAdjacentHTML('afterend',
        '<div class="alert warn"><b>Attendance alert:</b> you are below 75% in ' + UI.esc(lowS.join(', ')) + '. Attend regularly to avoid an attendance shortage.</div>');
    } catch (e) { /* the alert is optional */ }
  };

  /* ---------- 5. Help guide ---------- */
  const GUIDE = {
    ADMIN: [
      ['Approve a new faculty member', ['When a faculty signs up you get a bell notification.', 'Open People > Approval requests.', 'Click Approve (they can sign in at once) or Reject (the request is deleted).']],
      ['Add students or faculty', ['Open Students or Faculty and click Add student / Add faculty, or use Import from file for many at once.', 'Share the sign-in details shown after creating the account.']],
      ['Upload many records from Excel', ['Open Office > Bulk upload.', 'Download the Excel template of the record type, fill it, then click Import file.', 'Check the preview, then confirm. Rows that already exist are skipped.']],
      ['Set up the timetable', ['Open Timetable, choose a section and use List view > Add timetable entry, or import a whole timetable from Bulk upload.']],
      ['Issue hall tickets and publish results', ['Hall tickets > Issue hall tickets gives every student of the exam\'s department a ticket.', 'Results > Enter marks (bulk), or import results from Excel.']],
      ['See reports and the audit trail', ['System > Reports shows department-wise attendance, marks and fee collection.', 'System > Audit log shows who did what and when.']]
    ],
    FACULTY: [
      ['Mark attendance for a class', ['Open Attendance > Mark class attendance.', 'Choose section, subject and date, tick who is present and save.']],
      ['Enter marks for a whole class', ['Open Results > Enter marks (bulk), choose the exam and type the marks. Grades are calculated automatically.']],
      ['Share study material', ['Open Study materials > Upload material, choose the subject and the file. Students of that department are notified.']],
      ['Approve leave requests', ['Open Leave requests and click Approve or Reject. The student is notified.']],
      ['Check students with low attendance', ['Open Attendance report, choose a department or section and the minimum percentage.']],
      ['Grade assignments', ['Open Assignments > Submissions, download the work, enter marks and feedback and save.']]
    ],
    STUDENT: [
      ['See my timetable', ['Open Timetable. The weekly view shows each day and time slot; today is highlighted.']],
      ['Check attendance and results', ['Attendance shows your overall percentage and each subject. Results shows your SGPA; use Print marks card for a printable copy.']],
      ['Pay fees online', ['Open Fees and click Pay online next to a pending fee. A receipt can be printed after payment.']],
      ['Submit an assignment', ['Open Assignments, click Submit work next to the assignment and upload your file. Uploading again replaces it.']],
      ['Apply for leave', ['Open Leave requests > Add leave request. You are notified when it is approved or rejected.']],
      ['Download study material and hall tickets', ['Study materials lists notes from your faculty. Hall tickets lists your exams; click Print for a copy.']]
    ]
  };
  const FAQ = [
    ['I forgot my password', 'On the sign-in page click "Forgot password?" and enter your registered email. You can also change it any time from the sidebar (Change password).'],
    ['A page is empty', 'Records appear once someone adds them: attendance and marks come from faculty, fees and hall tickets from the administrator.'],
    ['My faculty account says it is waiting for approval', 'New faculty accounts must be approved by an administrator before they can sign in.'],
    ['Which languages are supported?', 'English, Hindi and Kannada for menus and main headings (use the language box in the top bar).']
  ];
  Pages.help = async function (root) {
    const me = window.ME, tasks = GUIDE[me.role] || [];
    root.innerHTML = '<div class="help"><p class="muted" style="margin:0 0 16px">Short guides for the things you do most often as <b>' + UI.esc(me.role.toLowerCase()) + '</b>. Click a heading to open it.</p>' +
      '<h3 style="margin:0 0 10px">How do I…</h3>' + tasks.map((t, i) => '<details' + (i === 0 ? ' open' : '') + '><summary>' + UI.esc(t[0]) + '</summary><ol>' + t[1].map(s => '<li>' + UI.esc(s) + '</li>').join('') + '</ol></details>').join('') +
      '<h3 style="margin:20px 0 10px">Common questions</h3>' + FAQ.map(f => '<details><summary>' + UI.esc(f[0]) + '</summary><p style="margin:10px 0 0">' + UI.esc(f[1]) + '</p></details>').join('') +
      '<h3 style="margin:20px 0 10px">About</h3><div class="card"><b>CollegeDesk</b> – college management system. Spring Boot REST API with role-based access (admin, faculty, student) and a plain HTML/CSS/JavaScript web interface. ' +
      'Tips: use the moon icon for dark mode, the bell for notifications, and Export / Print on any table.</div></div>';
  };
})();
