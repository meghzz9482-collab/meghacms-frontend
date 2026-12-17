const Pages = {};
const $q = (s, r) => (r || document).querySelector(s);
const slim = o => { const x = {}; for (const k in o) { const v = o[k]; x[k] = (v && typeof v === 'object' && !Array.isArray(v) && v.id != null) ? { id: v.id } : v; } return x; };
const todayISO = () => new Date().toISOString().slice(0, 10);

/* ---------- generic add / edit form ---------- */
function fieldHtml(f, row, refs) {
  const cur = row ? row[f.n] : (f.def ? f.def(window.ME) : '');
  const id = 'f_' + f.n, req = f.req ? 'required' : '';
  const label = '<label for="' + id + '">' + UI.esc(f.l) + (f.req ? ' *' : '') + '</label>';
  let input;
  if (f.t === 'textarea') input = '<textarea id="' + id + '" rows="3" ' + req + '>' + UI.esc(cur ?? '') + '</textarea>';
  else if (f.t === 'select') input = '<select id="' + id + '" ' + req + '><option value="">Select…</option>' +
    f.opts.map(o => '<option value="' + UI.esc(o) + '"' + (o === cur ? ' selected' : '') + '>' + UI.esc(o) + '</option>').join('') + '</select>';
  else if (f.t === 'ref') {
    const curId = cur && typeof cur === 'object' ? cur.id : cur;
    const items = (refs[f.n] || []).map(i => ({ id: i.id, l: f.lab(i) })).sort((a, b) => a.l.localeCompare(b.l));
    input = '<select id="' + id + '" ' + req + '><option value="">Select…</option>' +
      items.map(i => '<option value="' + i.id + '"' + (i.id === curId ? ' selected' : '') + '>' + UI.esc(i.l) + '</option>').join('') + '</select>';
  } else if (f.t === 'bool') return '<div class="' + (f.full ? 'full' : '') + '"><label class="chk"><input type="checkbox" id="' + id + '"' + (row ? (cur ? ' checked' : '') : ' checked') + '> ' + UI.esc(f.l) + '</label></div>';
  else {
    const type = { date: 'date', time: 'time', datetime: 'datetime-local', number: 'number' }[f.t] || 'text';
    let val = cur ?? '';
    if (f.t === 'time') val = String(val).slice(0, 5);
    if (f.t === 'datetime') val = String(val).slice(0, 16);
    input = '<input id="' + id + '" type="' + type + '"' + (f.t === 'number' ? ' step="any"' : '') + ' value="' + UI.esc(val) + '" ' + req + '>';
  }
  return '<div class="' + (f.full ? 'full' : '') + '">' + label + input + '</div>';
}

function collect(fields) {
  const out = {};
  fields.forEach(f => {
    const el = document.getElementById('f_' + f.n);
    if (f.t === 'bool') { out[f.n] = el.checked; return; }
    let v = el.value.trim();
    if (v === '') v = null;
    else if (f.t === 'number') v = Number(v);
    else if (f.t === 'ref') v = { id: Number(v) };
    out[f.n] = v;
  });
  return out;
}

Pages.form = async function (cfg, row, done) {
  const me = window.ME;
  const fields = cfg.fields.filter(f => !f.roles || f.roles.includes(me.role));
  const refs = {};
  await Promise.all(fields.filter(f => f.t === 'ref').map(async f => { refs[f.n] = await API.get(f.ref); }));
  UI.modal({
    title: (row ? 'Edit ' : 'Add ') + cfg.single, okText: row ? 'Save changes' : 'Create', wide: fields.length > 5,
    body: '<form id="gform" class="form" novalidate>' + fields.map(f => fieldHtml(f, row, refs)).join('') + '</form>',
    onOk: async () => {
      const form = document.getElementById('gform');
      if (!form.reportValidity()) return false;
      const vals = collect(fields);
      if (row) await API.put(cfg.path + '/' + row.id, { ...slim(row), ...vals });
      else await API.post(cfg.path, vals);
      UI.toast(row ? 'Saved' : 'Created', 'ok');
      done();
    }
  });
};

/* ---------- bulk attendance ---------- */
Pages.markAttendance = async function (done) {
  const [secs, subs, studs] = await Promise.all([API.get('/sections'), API.get('/subjects'), API.get('/students')]);
  const secOpts = secs.map(s => '<option value="' + s.id + '">' + UI.esc(s.department.code + '-' + s.name) + '</option>').join('');
  UI.modal({
    title: 'Mark class attendance', okText: 'Save attendance', wide: true,
    body: '<div class="form"><div><label>Section</label><select id="maSec"><option value="">Select…</option>' + secOpts + '</select></div>' +
      '<div><label>Subject</label><select id="maSub"></select></div><div><label>Date</label><input id="maDate" type="date" value="' + todayISO() + '"></div></div>' +
      '<div id="maList" style="margin-top:16px"></div>',
    onOk: async () => {
      const sec = Number($q('#maSec').value), sub = Number($q('#maSub').value), date = $q('#maDate').value;
      if (!sec || !sub || !date) throw new Error('Choose section, subject and date');
      const boxes = [...document.querySelectorAll('#maList input[data-s]')];
      if (!boxes.length) throw new Error('No students in this section');
      await Promise.all(boxes.map(b => API.post('/attendance', { student: { id: Number(b.dataset.s) }, subject: { id: sub }, attendanceDate: date, present: b.checked })));
      UI.toast('Attendance saved for ' + boxes.length + ' students', 'ok');
      done();
    }
  });
  $q('#maSec').addEventListener('change', e => {
    const sec = secs.find(s => s.id === Number(e.target.value));
    const list = sec ? studs.filter(s => s.section && s.section.id === sec.id).sort((a, b) => a.usn.localeCompare(b.usn)) : [];
    const ss = sec ? subs.filter(s => s.department && s.department.id === sec.department.id) : [];
    $q('#maSub').innerHTML = ss.map(s => '<option value="' + s.id + '">' + UI.esc(s.code + ' – ' + s.name) + '</option>').join('');
    $q('#maList').innerHTML = list.length
      ? '<div class="tbl-wrap" style="max-height:300px;overflow:auto"><table><thead><tr><th>USN</th><th>Name</th><th>Present</th></tr></thead><tbody>' +
        list.map(s => '<tr><td>' + UI.esc(s.usn) + '</td><td>' + UI.esc(s.user.fullName) + '</td><td><input type="checkbox" data-s="' + s.id + '" checked style="width:auto"></td></tr>').join('') + '</tbody></table></div>'
      : '<div class="empty">No students found in this section.</div>';
  });
};

/* ---------- generic resource table ---------- */
Pages.resource = async function (root, key) {
  const cfg = R[key], me = window.ME, staff = me.role !== 'STUDENT';
  const can = a => ((cfg.perm && cfg.perm[a]) || []).includes(me.role);
  const deptOf = staff && cfg.dept ? cfg.dept : null;          // staff can filter and group records by department
  let cols = cfg.cols.filter(c => !c.roles || c.roles.includes(me.role));
  if (deptOf && !cols.some(c => c.l === 'Department')) cols = [{ l: 'Department', v: r => { const d = deptOf(r); return d ? d.code : ''; } }].concat(cols);
  const acts = (cfg.actions || []).filter(a => !a.roles || a.roles.includes(me.role));
  const tools = (cfg.tools || []).filter(x => x.roles.includes(me.role));
  const state = { q: '', dept: '', page: 1, size: 10 };
  const depts = deptOf ? await API.get('/departments') : [];
  const dcode = r => { const d = deptOf(r); return d && d.code ? d.code : '~'; };
  let rows = [];

  const load = async () => {
    let d = await API.get(cfg.path);
    if (cfg.filter) d = cfg.filter(d, me);
    if (cfg.sort) d.sort(cfg.sort);
    if (deptOf) d.sort((a, b) => dcode(a).localeCompare(dcode(b)));   // stable: keeps the page's own order inside each department
    rows = d;
  };
  await load();
  const text = (c, r) => { const v = c.v(r); return v == null || v === 'undefined' ? '' : String(v); };
  const filtered = () => {
    const q = state.q.toLowerCase();
    return rows.filter(r => (!state.dept || (deptOf(r) && String(deptOf(r).id) === state.dept)) && (!q || cols.some(c => text(c, r).toLowerCase().includes(q))));
  };

  root.innerHTML = '<div class="toolbar"><input class="search" id="q" placeholder="Search ' + UI.esc(cfg.title.toLowerCase()) + '…" aria-label="Search">' +
    (deptOf ? '<select id="dsel" style="width:auto" aria-label="Department"><option value="">All departments</option>' + depts.map(d => '<option value="' + d.id + '">' + UI.esc(d.name) + '</option>').join('') + '</select>' : '') +
    '<span class="sp"></span><button class="btn" id="exp">' + UI.icon('download') + ' ' + UI.esc(L('Export CSV')) + '</button><button class="btn" id="prt">' + UI.icon('print') + ' ' + UI.esc(L('Print')) + '</button>' +
    (window.IMPORTS && IMPORTS[key] && can('c') ? '<button class="btn" id="imp">' + UI.icon('upload') + ' Import file</button>' : '') +
    tools.map((x, i) => '<button class="btn ' + (x.cls || '') + '" data-tool="' + i + '">' + UI.esc(x.label) + '</button>').join('') +
    (can('c') ? '<button class="btn primary" id="add">' + UI.icon('plus') + ' Add ' + UI.esc(cfg.single) + '</button>' : '') + '</div><div id="sum"></div><div id="tbl"></div>';

  const reload = async () => { try { await load(); draw(); if (window.refreshBell) window.refreshBell(); } catch (e) { UI.toast(e.message, 'bad'); } };

  function draw() {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / state.size));
    state.page = Math.min(state.page, pages);
    const from = (state.page - 1) * state.size, slice = list.slice(from, from + state.size);
    const hasAct = can('u') || can('d') || acts.length;
    $q('#sum', root).innerHTML = cfg.summary ? cfg.summary(rows, me) : '';
    if (!list.length) {
      const msg = !staff && cfg.emptyStudent && !rows.length ? cfg.emptyStudent : 'No ' + cfg.title.toLowerCase() + ' found.';
      $q('#tbl', root).innerHTML = '<div class="tbl-wrap"><div class="empty">' + UI.esc(msg) + '</div></div>';
      return;
    }
    const counts = {};
    if (deptOf) list.forEach(r => { const c = dcode(r); counts[c] = (counts[c] || 0) + 1; });
    const ncol = cols.length + (hasAct ? 1 : 0);
    let last = null;
    const body = slice.map(r => {
      let head = '';
      if (deptOf) {
        const c = dcode(r);
        if (c !== last) { const d = deptOf(r); head = '<tr class="grp-row"><td colspan="' + ncol + '">' + UI.esc((d ? d.code + ' – ' + d.name : 'No department')) + ' · ' + counts[c] + ' record' + (counts[c] === 1 ? '' : 's') + '</td></tr>'; last = c; }
      }
      return head + '<tr>' + cols.map(c => {
        const tx = text(c, r);
        if (c.badge) return '<td>' + (tx ? UI.badge(tx) : '—') + '</td>';
        const short = tx.length > 70 ? tx.slice(0, 70) + '…' : tx;
        return '<td' + (tx.length > 70 ? ' title="' + UI.esc(tx) + '"' : '') + '>' + (short ? UI.esc(short) : '—') + '</td>';
      }).join('') + (hasAct ? '<td class="act">' +
        acts.map((a, i) => (!a.show || a.show(r, me)) ? '<button class="btn sm ' + (a.cls || '') + '" data-a="x' + i + '" data-id="' + r.id + '">' + UI.esc(a.label) + '</button>' : '').join('') +
        (can('u') ? '<button class="btn sm" data-a="edit" data-id="' + r.id + '" aria-label="Edit">' + UI.icon('edit') + '</button>' : '') +
        (can('d') ? '<button class="btn sm danger" data-a="del" data-id="' + r.id + '" aria-label="Delete">' + UI.icon('trash') + '</button>' : '') + '</td>' : '') + '</tr>';
    }).join('');
    $q('#tbl', root).innerHTML = '<div class="tbl-wrap"><table><thead><tr>' + cols.map(c => '<th>' + UI.esc(c.l) + '</th>').join('') + (hasAct ? '<th></th>' : '') + '</tr></thead><tbody>' + body +
      '</tbody></table></div><div class="pager"><span>Showing ' + (from + 1) + '–' + (from + slice.length) + ' of ' + list.length + '</span><div>' +
      '<button class="btn sm" data-p="-1"' + (state.page <= 1 ? ' disabled' : '') + '>Previous</button><span style="padding:4px 8px">Page ' + state.page + ' / ' + pages + '</span>' +
      '<button class="btn sm" data-p="1"' + (state.page >= pages ? ' disabled' : '') + '>Next</button></div></div>';
  }

  $q('#q', root).addEventListener('input', e => { state.q = e.target.value; state.page = 1; draw(); });
  if (deptOf) $q('#dsel', root).addEventListener('change', e => { state.dept = e.target.value; state.page = 1; draw(); });
  $q('#exp', root).addEventListener('click', () => Export.csv(filtered(), cols, cfg.title));
  $q('#prt', root).addEventListener('click', () => Export.print(cfg.title, cols, filtered()));
  const imp = $q('#imp', root);
  if (imp) imp.addEventListener('click', () => Importer.open(key, reload).catch(e => UI.toast(e.message, 'bad')));
  const add = $q('#add', root);
  if (add) add.addEventListener('click', () => Pages.form(cfg, null, reload).catch(e => UI.toast(e.message, 'bad')));
  root.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => Pages[tools[b.dataset.tool].run](reload).catch(e => UI.toast(e.message, 'bad'))));

  $q('#tbl', root).addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) { state.page += Number(b.dataset.p); draw(); return; }
    const row = rows.find(r => String(r.id) === b.dataset.id); if (!row) return;
    try {
      if (b.dataset.a === 'edit') await Pages.form(cfg, row, reload);
      else if (b.dataset.a === 'del') {
        if (await UI.confirm('Delete ' + cfg.single, 'This cannot be undone. Continue?', 'Delete')) { await API.del(cfg.path + '/' + row.id); UI.toast('Deleted', 'ok'); await reload(); }
      } else if (b.dataset.a && b.dataset.a[0] === 'x') { const act = acts[Number(b.dataset.a.slice(1))]; await act.run(row, reload); if (!act.quiet) UI.toast('Done', 'ok'); await reload(); }
    } catch (ex) { UI.toast(ex.message, 'bad'); }
  });
  draw();
};

/* ---------- admin: users ---------- */
Pages.users = async function (root) {
  const state = { role: '' };
  const depts = await API.get('/departments');
  let rows = [];
  const me = window.ME;
  root.innerHTML = '<div class="toolbar"><select id="uRole" style="width:auto"><option value="">All roles</option><option>STUDENT</option><option>FACULTY</option><option>ADMIN</option></select>' +
    '<select id="uDept" style="width:auto"><option value="">All departments</option>' + depts.map(d => '<option value="' + d.id + '">' + UI.esc(d.name) + '</option>').join('') + '</select>' +
    '<label class="chk" style="margin:0"><input type="checkbox" id="uPend"> Pending approval only</label><span class="sp"></span>' +
    '<button class="btn" id="uImp">' + UI.icon('upload') + ' Import users file</button><button class="btn primary" id="uAdd">' + UI.icon('plus') + ' Add user</button></div><div id="tbl"></div>';
  const load = async () => {
    const qs = [];
    if ($q('#uRole', root).value) qs.push('role=' + $q('#uRole', root).value);
    if ($q('#uPend', root).checked) qs.push('pending=true');
    rows = await API.get('/admin/users' + (qs.length ? '?' + qs.join('&') : ''));
    draw();
  };
  const draw = () => {
    const vis = rows.filter(u => !$q('#uDept', root).value || String(u.departmentId) === $q('#uDept', root).value);
    $q('#tbl', root).innerHTML = vis.length ? '<div class="tbl-wrap"><table><thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>ID</th><th>Department</th><th>Status</th><th></th></tr></thead><tbody>' +
      vis.map(u => '<tr><td>' + UI.esc(u.fullName) + '</td><td>' + UI.esc(u.username) + '</td><td>' + UI.esc(u.email) + '</td><td>' + UI.badge(u.role) + '</td><td>' + UI.esc(u.usn || u.employeeCode || '—') +
        '</td><td>' + UI.esc(u.departmentName || '—') + '</td><td>' + UI.badge(u.active ? 'ACTIVE' : (u.pendingApproval ? 'PENDING APPROVAL' : 'INACTIVE')) + '</td><td class="act">' +
        (u.pendingApproval ? '<button class="btn sm primary" data-a="approve" data-id="' + u.id + '">Approve</button>' : '') +
        (u.id !== me.id ? '<button class="btn sm" data-a="toggle" data-id="' + u.id + '">' + (u.active ? 'Deactivate' : 'Activate') + '</button>' : '') +
        (u.role === 'STUDENT' ? '<button class="btn sm" data-a="demo" data-id="' + u.id + '">Add demo records</button>' : '') +
        '<button class="btn sm" data-a="unlock" data-id="' + u.id + '">Unlock</button>' +
        (u.id !== me.id ? '<button class="btn sm danger" data-a="del" data-id="' + u.id + '" aria-label="Delete">' + UI.icon('trash') + '</button>' : '') + '</td></tr>').join('') +
      '</tbody></table></div>' : '<div class="tbl-wrap"><div class="empty">No users found.</div></div>';
  };
  $q('#uRole', root).addEventListener('change', load);
  $q('#uPend', root).addEventListener('change', load);
  $q('#uImp', root).addEventListener('click', () => Importer.open('users', load).catch(e => UI.toast(e.message, 'bad')));
  $q('#uDept', root).addEventListener('change', draw);
  $q('#tbl', root).addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const u = rows.find(x => String(x.id) === b.dataset.id); if (!u) return;
    try {
      if (b.dataset.a === 'approve') await API.put('/admin/users/' + u.id + '/approve');
      else if (b.dataset.a === 'toggle') await API.put('/admin/users/' + u.id + '/active?value=' + (!u.active));
      else if (b.dataset.a === 'unlock') await API.put('/admin/users/' + u.id + '/unlock');
      else if (b.dataset.a === 'demo') {
        if (!(await UI.confirm('Add demo records', 'Create sample attendance, results and hall tickets for ' + u.fullName + '? Use this only for demonstrations.', 'Add'))) return;
        const r = await API.post('/admin/users/' + u.id + '/demo-records');
        UI.toast('Added ' + r.attendance + ' attendance, ' + r.results + ' results, ' + r.hallTickets + ' hall tickets, ' + r.fees + ' fee records', 'ok');
      }
      else if (b.dataset.a === 'del') { if (!(await UI.confirm('Delete user', 'Delete ' + u.fullName + '? This removes their login and profile.', 'Delete'))) return; await API.del('/admin/users/' + u.id); }
      UI.toast('Done', 'ok'); await load();
    } catch (ex) { UI.toast(ex.message, 'bad'); }
  });
  $q('#uAdd', root).addEventListener('click', () => Pages.addUser(null, load).catch(e => UI.toast(e.message, 'bad')));
  await load();
};

/* ---------- dashboards ---------- */
const stat = (l, v, s, href, hl) => '<' + (href ? 'a href="' + href + '"' : 'div') + ' class="stat' + (hl ? ' hl' : '') + '"><div class="l">' + UI.esc(l) + '</div><div class="v">' + UI.esc(v) + '</div>' +
  (s ? '<div class="s">' + UI.esc(s) + '</div>' : '') + '</' + (href ? 'a' : 'div') + '>';
const listCard = (title, items, link) => '<div class="card"><h3>' + UI.esc(title) + (link ? ' <a href="' + link + '" style="float:right;font-size:13px;font-weight:500">View all</a>' : '') + '</h3>' +
  (items.length ? '<ul class="list">' + items.join('') + '</ul>' : '<div class="empty" style="padding:20px">Nothing to show</div>') + '</div>';
const li = (a, b, right) => '<li><div>' + UI.esc(a) + (b ? '<small>' + UI.esc(b) + '</small>' : '') + '</div><div>' + (right || '') + '</div></li>';
const annItems = a => a.slice().sort((x, y) => String(y.createdAt).localeCompare(String(x.createdAt))).slice(0, 5).map(x => li(x.title, UI.fmtDate(x.createdAt), UI.badge(x.audience)));
const evItems = e => e.filter(x => x.eventDate >= todayISO()).sort((a, b) => a.eventDate.localeCompare(b.eventDate)).slice(0, 5).map(x => li(x.title, x.venue, '<small>' + UI.fmtDate(x.eventDate) + '</small>'));
const classItems = tt => { const d = DAYS[(new Date().getDay() + 6) % 7]; return tt.filter(x => x.dayOfWeek === d).sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))
  .map(x => li(x.subject.name, 'Room ' + x.classroom.roomNumber + ' · ' + (x.faculty.user ? x.faculty.user.fullName : ''), '<small>' + UI.fmtTime(x.startTime) + '</small>')); };

