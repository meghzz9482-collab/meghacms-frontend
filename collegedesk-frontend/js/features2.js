/* ===== CollegeDesk v4 features =====
   1 Timetable clash detection · 2 Global search + Student 360° profile + ID card · 3 Result analysis
   4 Fee defaulters + reminders · 5 Notify low-attendance students · 6 My progress (student)
   Pure frontend: uses only the existing API. Load after features.js. */
(function () {
  const css = document.createElement('style');
  css.textContent = `
.srch-in{font-size:16px;padding:12px 14px}
.srch-grp{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);font-weight:600;margin:14px 0 4px}
.srch-it{display:flex;justify-content:space-between;gap:10px;padding:9px 10px;border-radius:8px;cursor:pointer}
.srch-it:hover,.srch-it:focus{background:var(--tint);outline:none}
.srch-it small{color:var(--muted)}
.prof{display:flex;gap:14px;align-items:center;margin-bottom:14px}
.prof .big{width:60px;height:60px;border-radius:50%;background:var(--tint);color:var(--brand-d);display:grid;place-items:center;font-size:24px;font-weight:700;flex:none}
.prof h3{margin:0;font-size:18px}.prof p{margin:2px 0 0;color:var(--muted)}
.lc svg{display:block;max-width:100%;height:auto}.lc svg text{fill:var(--ink2);font-size:10px}`;
  document.head.appendChild(css);

  const hm = t => String(t || '').slice(0, 5);
  const cap = s => String(s || '').charAt(0) + String(s || '').slice(1).toLowerCase();
  const sum = (list, f) => list.reduce((s, x) => s + Number(f(x) || 0), 0);
  const secName = s => (s ? (s.department ? s.department.code + '-' : '') + s.name : '');
  const nameOf = s => (s && s.user ? s.user.fullName : '');
  const today = () => new Date().toISOString().slice(0, 10);
  const pool = async (items, fn, n) => { let i = 0; const out = { ok: 0, fail: [] }; await Promise.all(Array.from({ length: n || 4 }, async () => { while (i < items.length) { const it = items[i++]; try { await fn(it); out.ok++; } catch (e) { out.fail.push(e.message); } } })); return out; };

  Object.assign(I18N.hi, { 'Result analysis': 'परिणाम विश्लेषण', 'My progress': 'मेरी प्रगति', 'Fee defaulters': 'शुल्क बकायादार' });
  Object.assign(I18N.kn, { 'Result analysis': 'ಫಲಿತಾಂಶ ವಿಶ್ಲೇಷಣೆ', 'My progress': 'ನನ್ನ ಪ್ರಗತಿ', 'Fee defaulters': 'ಶುಲ್ಕ ಬಾಕಿದಾರರು' });

  /* ---------- 1. Timetable clash detection (works for the form and for bulk import) ---------- */
  async function checkClash(b, selfId) {
    if (!b || !b.dayOfWeek || !b.startTime || !b.endTime) return;
    const s = hm(b.startTime), e = hm(b.endTime);
    if (e <= s) throw new Error('End time must be after the start time');
    const rows = await API.get('/timetable');
    for (const r of rows) {
      if (selfId && r.id === selfId) continue;
      if (r.dayOfWeek !== b.dayOfWeek || !(s < hm(r.endTime) && e > hm(r.startTime))) continue;
      const why = [];
      if (b.faculty && r.faculty && b.faculty.id === r.faculty.id) why.push('the same faculty member');
      if (b.classroom && r.classroom && b.classroom.id === r.classroom.id) why.push('the same room');
      if (b.section && r.section && b.section.id === r.section.id) why.push('the same section');
      if (why.length) throw new Error('Timetable clash on ' + cap(r.dayOfWeek) + ' ' + hm(r.startTime) + '–' + hm(r.endTime) + ' with ' + (r.subject ? r.subject.name : 'another class') + ' (' + secName(r.section) + '): ' + why.join(' and ') + ' is already booked.');
    }
  }
  if (!API.__clashGuard) {
    API.__clashGuard = true;
    const post = API.post, put = API.put;
    API.post = async (p, b) => { if (p === '/timetable') await checkClash(b, null); return post(p, b); };
    API.put = async (p, b) => { const m = /^\/timetable\/(\d+)$/.exec(p); if (m) await checkClash(b, Number(m[1])); return put(p, b); };
  }

  /* ---------- 2. Student 360° profile, ID card, global search ---------- */
  const GP = { 'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'F': 0 };
  const sgpaOf = rows => { let p = 0, c = 0; rows.forEach(r => { const g = GP[r.grade], cr = Number((r.exam && r.exam.subject && r.exam.subject.credits) || 3); if (g != null) { p += g * cr; c += cr; } }); return c ? p / c : null; };

  function idCard(s) {
    Export.show('<div style="width:340px;border:2px solid #0284C7;border-radius:12px;padding:16px;margin:0 auto;font-family:Arial,sans-serif;color:#000">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0284C7;padding-bottom:8px;margin-bottom:12px"><b style="font-size:18px;display:flex;align-items:center;gap:8px">' + Brand.img(30) + 'CollegeDesk</b><span style="font-size:12px;letter-spacing:1px">STUDENT ID</span></div>' +
      '<div style="display:flex;gap:14px"><div style="width:90px;height:110px;border:1px solid #999;display:grid;place-items:center;font-size:38px;font-weight:700;color:#0284C7">' + UI.esc(nameOf(s).charAt(0)) + '</div>' +
      '<div style="line-height:1.7;font-size:13px"><b style="font-size:16px">' + UI.esc(nameOf(s)) + '</b><br>USN: <b>' + UI.esc(s.usn) + '</b><br>' + UI.esc(s.department ? s.department.name : '') + '<br>Section: ' + UI.esc(secName(s.section)) + ' · Sem ' + UI.esc(s.semester || '') + '<br>Phone: ' + UI.esc(s.phone || '—') + '</div></div>' +
      '<p style="font-size:11px;margin:12px 0 0;color:#444">If found, please return to the college office. Valid for the current academic year.</p></div>');
  }

  Pages.studentCard = async function (s) {
    const me = window.ME;
    const safe = async p => { try { return await API.get(p); } catch (e) { return null; } };
    const [att, res, fees, leaves] = await Promise.all([safe('/attendance'), safe('/exam-results'), me.role === 'ADMIN' ? safe('/fee-payments') : Promise.resolve(null), safe('/leave-requests')]);
    const mine = l => (l || []).filter(x => x.student && x.student.id === s.id);
    const a = mine(att), r = mine(res), f = mine(fees), lv = mine(leaves), g = sgpaOf(r);
    const aPresent = a.filter(x => x.present).length;
    const m = UI.modal({
      title: 'Student profile', wide: true, hideOk: true,
      body: '<div class="prof"><div class="big">' + UI.esc(nameOf(s).charAt(0)) + '</div><div><h3>' + UI.esc(nameOf(s)) + '</h3><p>' + UI.esc(s.usn) + ' · ' + UI.esc(s.department ? s.department.name : '') + ' · Section ' + UI.esc(secName(s.section)) + ' · Sem ' + UI.esc(s.semester || '—') + '</p>' +
        '<p>' + UI.esc(s.user ? s.user.email : '') + (s.phone ? ' · ' + UI.esc(s.phone) : '') + '</p></div></div>' +
        '<div class="grid g4" style="margin-bottom:14px">' + stat('Attendance', a.length ? Math.round(aPresent * 100 / a.length) + '%' : '—', a.length ? aPresent + ' of ' + a.length + ' classes' : 'no records', null, a.length > 0 && aPresent * 100 / a.length < 75) +
        stat('SGPA', g == null ? '—' : g.toFixed(2), r.length + ' results') +
        (fees ? stat('Fees due', UI.money(sum(f.filter(x => x.status !== 'PAID'), x => x.amount)), f.filter(x => x.status !== 'PAID').length + ' pending') : '') +
        stat('Leave requests', lv.length, lv.filter(x => x.status === 'PENDING').length + ' pending') + '</div>' +
        (a.length ? Sum.attendance(a, { role: 'STUDENT' }) : '') +
        '<div class="toolbar" style="margin:0"><button class="btn" id="spCard">' + UI.icon('print') + ' Print ID card</button></div>'
    });
    m.el.querySelector('#spCard').addEventListener('click', () => idCard(s));
  };
  // a Profile button on every student row (admin and faculty)
  R.students.actions = [{ label: 'Profile', roles: ['ADMIN', 'FACULTY'], quiet: 1, run: r => Pages.studentCard(r) }].concat(R.students.actions || []);

  const SEARCH_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
  function openSearch() {
    const m = UI.modal({
      title: 'Search', hideOk: true,
      body: '<input class="srch-in" id="gsq" placeholder="Search students, faculty or subjects…" autocomplete="off"><div id="gsr" style="margin-top:6px;max-height:55vh;overflow:auto"><p class="muted" style="margin:14px 0 0">Type a name, USN, employee code, email or subject.</p></div>'
    });
    const q = m.el.querySelector('#gsq'), out = m.el.querySelector('#gsr');
    let studs = [], facs = [], subs = [];
    Promise.all([API.get('/students'), API.get('/faculty'), API.get('/subjects')]).then(r => { [studs, facs, subs] = r; if (q.value) run(); }).catch(e => { out.innerHTML = '<div class="err">' + UI.esc(e.message) + '</div>'; });
    const has = (t, w) => String(t || '').toLowerCase().includes(w);
    function run() {
      const w = q.value.trim().toLowerCase();
      if (!w) { out.innerHTML = '<p class="muted" style="margin:14px 0 0">Type a name, USN, employee code, email or subject.</p>'; return; }
      const S = studs.filter(s => has(nameOf(s), w) || has(s.usn, w) || has(s.user && s.user.email, w)).slice(0, 6);
      const F = facs.filter(f => has(nameOf(f), w) || has(f.employeeCode, w) || has(f.user && f.user.email, w)).slice(0, 5);
      const U = subs.filter(s => has(s.name, w) || has(s.code, w)).slice(0, 5);
      const item = (kind, id, a, b) => '<div class="srch-it" tabindex="0" data-k="' + kind + '" data-id="' + id + '"><div>' + UI.esc(a) + '</div><small>' + UI.esc(b) + '</small></div>';
      out.innerHTML = (S.length ? '<div class="srch-grp">Students</div>' + S.map(s => item('s', s.id, nameOf(s) + ' · ' + s.usn, s.department ? s.department.code : '')).join('') : '') +
        (F.length ? '<div class="srch-grp">Faculty</div>' + F.map(f => item('f', f.id, nameOf(f) + ' · ' + f.employeeCode, f.department ? f.department.code : '')).join('') : '') +
        (U.length ? '<div class="srch-grp">Subjects</div>' + U.map(s => item('u', s.id, s.code + ' – ' + s.name, s.department ? s.department.code : '')).join('') : '') +
        (S.length + F.length + U.length ? '' : '<p class="muted" style="margin:14px 0 0">No match for "' + UI.esc(q.value) + '".</p>');
    }
    q.addEventListener('input', run);
    out.addEventListener('click', ev => {
      const it = ev.target.closest('.srch-it'); if (!it) return;
      const id = Number(it.dataset.id);
      m.close();
      if (it.dataset.k === 's') Pages.studentCard(studs.find(x => x.id === id)).catch(e => UI.toast(e.message, 'bad'));
      else if (it.dataset.k === 'f') { const f = facs.find(x => x.id === id); UI.modal({ title: nameOf(f), hideOk: true, body: '<ul class="kv"><li><span>Employee code</span><b>' + UI.esc(f.employeeCode) + '</b></li><li><span>Department</span><b>' + UI.esc(f.department ? f.department.name : '—') + '</b></li><li><span>Designation</span><b>' + UI.esc(f.designation || '—') + '</b></li><li><span>Email</span><b>' + UI.esc(f.user ? f.user.email : '—') + '</b></li><li><span>Phone</span><b>' + UI.esc(f.phone || '—') + '</b></li></ul>' }); }
      else { const s = subs.find(x => x.id === id); UI.modal({ title: s.name, hideOk: true, body: '<ul class="kv"><li><span>Code</span><b>' + UI.esc(s.code) + '</b></li><li><span>Department</span><b>' + UI.esc(s.department ? s.department.name : '—') + '</b></li><li><span>Credits</span><b>' + UI.esc(s.credits) + '</b></li><li><span>Semester</span><b>' + UI.esc(s.semester) + '</b></li></ul>' }); }
    });
    out.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.classList.contains('srch-it')) ev.target.click(); });
    setTimeout(() => q.focus(), 0);
  }
  // called by app.js once the signed-in user is known
  window.initFeatures2 = function () {
    if (!window.ME || window.ME.role === 'STUDENT') return;
    const tools = document.querySelector('.hdr-tools');
    if (!tools || document.getElementById('btnSearch')) return;
    const b = document.createElement('button');
    b.className = 'icon-btn'; b.id = 'btnSearch'; b.title = 'Search (Ctrl+K)'; b.setAttribute('aria-label', 'Search'); b.innerHTML = SEARCH_ICON;
    b.addEventListener('click', openSearch);
    tools.insertBefore(b, tools.firstChild);
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!document.querySelector('.overlay')) openSearch(); } });
  };

  /* ---------- 3. Result analysis (faculty, admin) ---------- */
  Pages.resultAnalysis = async function (root) {
    const [exams, res, studs] = await Promise.all([API.get('/exams'), API.get('/exam-results'), API.get('/students')]);
    root.innerHTML = '<div class="toolbar"><select id="raExam" style="width:auto;min-width:280px"><option value="">Select an exam…</option>' +
      exams.slice().sort((a, b) => String(a.name + (a.subject ? a.subject.name : '')).localeCompare(b.name + (b.subject ? b.subject.name : ''))).map(e => '<option value="' + e.id + '">' + UI.esc(e.name + ' – ' + (e.subject ? e.subject.name + ' (' + e.subject.code + ')' : '')) + '</option>').join('') + '</select>' +
      '<label style="margin:0;display:flex;align-items:center;gap:6px">Pass mark % <input id="raPass" type="number" min="1" max="100" value="40" style="width:80px"></label><span class="sp"></span>' +
      '<button class="btn" id="raExp" disabled>' + UI.icon('download') + ' ' + UI.esc(L('Export CSV')) + '</button><button class="btn" id="raPrt" disabled>' + UI.icon('print') + ' ' + UI.esc(L('Print')) + '</button></div><div id="raBody"><div class="tbl-wrap"><div class="empty">Choose an exam to see the class performance.</div></div></div>';
    const body = $q('#raBody', root);
    let rows = [], cols = [], title = '';
    const calc = () => {
      const ex = exams.find(e => e.id === Number($q('#raExam', root).value));
      $q('#raExp', root).disabled = $q('#raPrt', root).disabled = !ex;
      if (!ex) { body.innerHTML = '<div class="tbl-wrap"><div class="empty">Choose an exam to see the class performance.</div></div>'; return; }
      const max = ex.maxMarks || 100, pass = Number($q('#raPass', root).value) || 40, list = res.filter(r => r.exam && r.exam.id === ex.id).slice().sort((a, b) => b.marks - a.marks);
      if (!list.length) { body.innerHTML = '<div class="tbl-wrap"><div class="empty">No marks have been entered for this exam yet.</div></div>'; rows = []; return; }
      let rank = 0, prev = null;
      rows = list.map((r, i) => { if (r.marks !== prev) { rank = i + 1; prev = r.marks; } const p = Math.round(r.marks * 100 / max * 10) / 10; return { rank, usn: r.student ? r.student.usn : '', name: nameOf(r.student), marks: r.marks, pct: p, grade: r.grade || '', ok: p >= pass }; });
      title = 'Result analysis – ' + ex.name + ' – ' + (ex.subject ? ex.subject.name : '');
      cols = [{ l: 'Rank', v: r => r.rank }, { l: 'USN', v: r => r.usn }, { l: 'Name', v: r => r.name }, { l: 'Marks', v: r => r.marks + ' / ' + max }, { l: '%', v: r => r.pct }, { l: 'Grade', v: r => r.grade }, { l: 'Result', v: r => (r.ok ? 'PASS' : 'FAIL') }];
      const avg = sum(rows, r => r.marks) / rows.length, passed = rows.filter(r => r.ok).length;
      const dep = ex.subject && ex.subject.department ? ex.subject.department.id : null, deptCount = studs.filter(s => s.department && s.department.id === dep).length;
      const dist = ['O', 'A+', 'A', 'B+', 'B', 'C', 'F'].map(g => ({ label: g, value: rows.filter(r => r.grade === g).length }));
      body.innerHTML = '<div class="grid g4" style="margin-bottom:14px">' + stat('Students', rows.length, deptCount > rows.length ? (deptCount - rows.length) + ' of ' + deptCount + ' have no result yet' : 'all have results') +
        stat('Class average', (Math.round(avg * 10) / 10) + ' / ' + max, Math.round(avg * 100 / max) + '%') + stat('Pass percentage', Math.round(passed * 100 / rows.length) + '%', passed + ' passed, ' + (rows.length - passed) + ' failed', null, passed < rows.length) +
        stat('Highest / lowest', list[0].marks + ' / ' + list[list.length - 1].marks, nameOf(list[0].student)) + '</div>' +
        '<div class="grid g2"><div class="card chart"><h3>Grade distribution</h3>' + Charts.columns(dist) + '</div><div class="card"><h3>Toppers</h3><ul class="list">' +
        rows.slice(0, 5).map(r => '<li><div>#' + r.rank + ' ' + UI.esc(r.name) + '<small>' + UI.esc(r.usn) + '</small></div><div><b>' + r.marks + '</b> <span class="muted">(' + r.pct + '%)</span></div></li>').join('') + '</ul></div></div>' +
        '<h3 style="margin:16px 0 8px">Rank list</h3><div class="tbl-wrap"><table><thead><tr>' + cols.map(c => '<th>' + UI.esc(c.l) + '</th>').join('') + '</tr></thead><tbody>' +
        rows.map(r => '<tr>' + cols.map(c => c.l === 'Result' ? '<td>' + UI.badge(r.ok ? 'PASS' : 'FAIL') + '</td>' : '<td>' + UI.esc(Export.cell(c, r)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    };
    $q('#raExam', root).addEventListener('change', calc);
    $q('#raPass', root).addEventListener('input', calc);
    $q('#raExp', root).addEventListener('click', () => rows.length && Export.csv(rows, cols, 'result-analysis'));
    $q('#raPrt', root).addEventListener('click', () => rows.length && Export.print(title, cols, rows));
  };

  /* ---------- 4. Fee defaulters + reminders (admin) ---------- */
  Pages.feeDefaulters = async function (root) {
    const [fees, studs, deps] = await Promise.all([API.get('/fee-payments'), API.get('/students'), API.get('/departments')]);
    const byId = {}; studs.forEach(s => { byId[s.id] = s; });
    const g = {};
    fees.filter(f => f.status !== 'PAID' && f.student).forEach(f => {
      const x = g[f.student.id] = g[f.student.id] || { s: byId[f.student.id] || f.student, due: 0, n: 0, oldest: null, overdue: false };
      x.due += Number(f.amount || 0); x.n++;
      if (f.dueDate && (!x.oldest || f.dueDate < x.oldest)) x.oldest = f.dueDate;
      if (f.status === 'OVERDUE' || (f.dueDate && f.dueDate < today())) x.overdue = true;
    });
    let rows = Object.values(g).sort((a, b) => b.due - a.due), dept = '';
    const cols = [{ l: 'Department', v: r => (r.s.department ? r.s.department.code : '') }, { l: 'USN', v: r => r.s.usn }, { l: 'Name', v: r => nameOf(r.s) }, { l: 'Pending items', v: r => r.n },
      { l: 'Amount due', v: r => UI.money(r.due) }, { l: 'Oldest due date', v: r => (r.oldest ? UI.fmtDate(r.oldest) : '') }, { l: 'Status', v: r => (r.overdue ? 'OVERDUE' : 'DUE') }];
    root.innerHTML = '<div class="toolbar"><select id="fdDept" style="width:auto"><option value="">All departments</option>' + deps.map(d => '<option value="' + d.id + '">' + UI.esc(d.name) + '</option>').join('') + '</select><span class="sp"></span>' +
      '<button class="btn" id="fdExp">' + UI.icon('download') + ' ' + UI.esc(L('Export CSV')) + '</button><button class="btn" id="fdPrt">' + UI.icon('print') + ' ' + UI.esc(L('Print')) + '</button><button class="btn primary" id="fdAll">Remind all</button></div><div id="fdBody"></div>';
    const view = () => rows.filter(r => !dept || (r.s.department && String(r.s.department.id) === dept));
    const msg = r => 'You have ' + UI.money(r.due) + ' pending in ' + r.n + ' fee item' + (r.n === 1 ? '' : 's') + (r.oldest ? ' (oldest due ' + UI.fmtDate(r.oldest) + ')' : '') + '. Please pay at the earliest.';
    const send = r => API.post('/notifications', { recipient: { id: r.s.user.id }, title: 'Fee reminder', message: msg(r) });
    const draw = () => {
      const v = view(), total = sum(v, r => r.due);
      $q('#fdAll', root).textContent = 'Remind all (' + v.length + ')'; $q('#fdAll', root).disabled = !v.length;
      $q('#fdBody', root).innerHTML = '<div class="grid g4" style="margin-bottom:14px">' + stat('Students with dues', v.length, '') + stat('Total pending', UI.money(total), '', null, total > 0) + stat('Overdue', v.filter(r => r.overdue).length, 'past the due date') + '</div>' +
        (v.length ? '<div class="tbl-wrap"><table><thead><tr>' + cols.map(c => '<th>' + UI.esc(c.l) + '</th>').join('') + '<th></th></tr></thead><tbody>' +
          v.map((r, i) => '<tr>' + cols.map(c => c.l === 'Status' ? '<td>' + UI.badge(r.overdue ? 'OVERDUE' : 'PENDING') + '</td>' : '<td>' + UI.esc(Export.cell(c, r)) + '</td>').join('') + '<td class="act"><button class="btn sm" data-i="' + i + '">Send reminder</button></td></tr>').join('') + '</tbody></table></div>'
          : '<div class="tbl-wrap"><div class="empty">No pending fees. Everyone has paid.</div></div>');
    };
    $q('#fdDept', root).addEventListener('change', e => { dept = e.target.value; draw(); });
    $q('#fdBody', root).addEventListener('click', async e => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      try { await send(view()[Number(b.dataset.i)]); UI.toast('Reminder sent', 'ok'); } catch (x) { UI.toast(x.message, 'bad'); }
    });
    $q('#fdAll', root).addEventListener('click', async () => {
      const v = view();
      if (!(await UI.confirm('Send reminders', 'Send a fee reminder notification to ' + v.length + ' student' + (v.length === 1 ? '' : 's') + '?', 'Send'))) return;
      const r = await pool(v, send, 4);
      UI.toast('Reminders sent: ' + r.ok + (r.fail.length ? ', failed: ' + r.fail.length : ''), r.fail.length ? 'bad' : 'ok');
    });
    $q('#fdExp', root).addEventListener('click', () => Export.csv(view(), cols, 'fee-defaulters'));
    $q('#fdPrt', root).addEventListener('click', () => Export.print('Fee defaulters', cols, view()));
    draw();
  };

  /* ---------- 5. "Notify students below the minimum" on the attendance report ---------- */
  const baseAttReport = Pages.attReport;
  Pages.attReport = async function (root) {
    await baseAttReport(root);
    const bar = root.querySelector('.toolbar'), ref = root.querySelector('#arExp');
    if (!bar || !ref) return;
    const btn = document.createElement('button');
    btn.className = 'btn'; btn.id = 'arNotify'; btn.type = 'button'; btn.textContent = 'Notify students below minimum';
    bar.insertBefore(btn, ref);
    btn.addEventListener('click', async () => {
      const low = [...root.querySelectorAll('#rep tbody tr')].filter(tr => tr.querySelector('.badge.bad'));
      if (!low.length) { UI.toast('No student is below the minimum.', 'ok'); return; }
      const thr = root.querySelector('#arThr').value || '75';
      if (!(await UI.confirm('Notify students', 'Send an attendance warning to ' + low.length + ' student' + (low.length === 1 ? '' : 's') + '?', 'Send'))) return;
      try {
        const byUsn = {}; (await API.get('/students')).forEach(s => { byUsn[s.usn] = s; });
        const r = await pool(low, tr => {
          const s = byUsn[tr.children[0].textContent]; if (!s || !s.user) throw new Error('student not found');
          return API.post('/notifications', { recipient: { id: s.user.id }, title: 'Attendance warning', message: 'Your attendance is ' + tr.children[5].textContent + ', below the required ' + thr + '%. Please attend classes regularly.' });
        }, 4);
        UI.toast('Warnings sent: ' + r.ok + (r.fail.length ? ', failed: ' + r.fail.length : ''), r.fail.length ? 'bad' : 'ok');
      } catch (e) { UI.toast(e.message, 'bad'); }
    });
  };

  /* ---------- 6. My progress (student): trends over time ---------- */
  function line(points, o) {
    o = o || {};
    if (points.length < 2) return '<div class="empty" style="padding:20px">Not enough data yet (at least 2 points are needed).</div>';
    const W = 540, H = 190, pl = 32, pr = 12, pt = 16, pb = 34, x = i => pl + (W - pl - pr) * i / (points.length - 1), y = v => pt + (H - pt - pb) * (1 - v / 100), step = Math.ceil(points.length / 8);
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Line chart">';
    [0, 25, 50, 75, 100].forEach(t => { s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="var(--line)"/><text x="' + (pl - 5) + '" y="' + (y(t) + 3) + '" text-anchor="end">' + t + '</text>'; });
    if (o.target != null) s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(o.target) + '" y2="' + y(o.target) + '" stroke="#D97706" stroke-dasharray="5 4"/><text x="' + (W - pr) + '" y="' + (y(o.target) - 4) + '" text-anchor="end" style="fill:#D97706">' + o.target + '% minimum</text>';
    s += '<polyline fill="none" stroke-width="2.5" style="stroke:var(--brand)" points="' + points.map((p, i) => x(i) + ',' + y(p.value)).join(' ') + '"/>';
    points.forEach((p, i) => { s += '<circle cx="' + x(i) + '" cy="' + y(p.value) + '" r="4" style="fill:var(--brand)"><title>' + UI.esc(p.label + ': ' + p.value + '%') + '</title></circle>';
      if (i % step === 0 || i === points.length - 1) s += '<text x="' + x(i) + '" y="' + (H - 12) + '" text-anchor="middle">' + UI.esc(p.label) + '</text>'; });
    return s + '</svg>';
  }
  Pages.progress = async function (root) {
    const [att, res] = await Promise.all([API.get('/attendance'), API.get('/exam-results')]);
    const ex = res.filter(r => r.exam && r.exam.maxMarks).slice().sort((a, b) => String(a.exam.examDate).localeCompare(String(b.exam.examDate)))
      .map(r => ({ label: (r.exam.subject ? r.exam.subject.code : r.exam.name), value: Math.round(r.marks * 100 / r.exam.maxMarks) }));
    const wk = {};
    att.forEach(a => { const d = new Date(a.attendanceDate + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const k = d.toISOString().slice(0, 10); const x = wk[k] = wk[k] || [0, 0]; x[1]++; if (a.present) x[0]++; });
    let p = 0, t = 0;
    const at = Object.keys(wk).sort().map(k => { p += wk[k][0]; t += wk[k][1]; return { label: UI.fmtDate(k).slice(0, 6), value: Math.round(p * 100 / t) }; });
    const trend = ex.length >= 2 ? ex[ex.length - 1].value - ex[ex.length - 2].value : null;
    root.innerHTML = '<div class="grid g4" style="margin-bottom:16px">' + stat('Latest exam', ex.length ? ex[ex.length - 1].value + '%' : '—', ex.length ? ex[ex.length - 1].label : 'no results yet') +
      stat('Change vs previous', trend == null ? '—' : (trend > 0 ? '+' : '') + trend + '%', trend == null ? '' : trend >= 0 ? 'keep it up' : 'room to improve', null, trend != null && trend < 0) +
      stat('Attendance so far', at.length ? at[at.length - 1].value + '%' : '—', at.length ? (at[at.length - 1].value < 75 ? 'below 75%' : 'on track') : 'no records yet', null, at.length > 0 && at[at.length - 1].value < 75) + '</div>' +
      '<div class="grid g2"><div class="card lc"><h3>Exam performance over time (%)</h3>' + line(ex) + '</div><div class="card lc"><h3>Attendance trend, cumulative (%)</h3>' + line(at, { target: 75 }) + '</div></div>';
  };
})();
