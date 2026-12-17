(async function () {
  const $ = id => document.getElementById(id);
  API.onUnauth = () => { location.href = 'index.html'; };

  let me;
  try { me = await API.get('/auth/me'); } catch (e) { location.href = 'index.html'; return; }
  window.ME = me;

  const paintUser = () => {
    $('uName').textContent = window.ME.fullName || window.ME.username;
    $('uRole').textContent = window.ME.role.toLowerCase();
    $('avatar').textContent = (window.ME.fullName || window.ME.username || '?').trim().charAt(0).toUpperCase();
  };
  window.paintUser = paintUser;
  paintUser();
  $('btnMenu').innerHTML = UI.icon('menu');
  $('btnPwd').innerHTML = UI.icon('key') + ' ' + UI.esc(L('Change password'));
  $('btnOut').innerHTML = UI.icon('out') + ' ' + UI.esc(L('Sign out'));

  // warn when the backend running is an older build (it would return "Not found" on newer pages)
  API.get('/health').then(h => {
    if (!h || !h.version) {
      const b = document.createElement('div');
      b.className = 'banner';
      b.textContent = 'The backend that is running is an older version, so some pages will show "Not found". Stop it and start the latest collegedesk-backend, then reload this page.';
      document.querySelector('.top').after(b);
    }
  }).catch(() => {});

  // ---- language + theme ----
  $('langSel').value = LANG;
  $('langSel').addEventListener('change', e => { try { localStorage.setItem('cd_lang', e.target.value); } catch (x) { /* ignore */ } location.reload(); });
  const paintTheme = () => { $('btnTheme').innerHTML = UI.icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon'); };
  paintTheme();
  $('btnTheme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('cd_theme', next); } catch (x) { /* ignore */ }
    paintTheme();
  });

  // ---- notification bell ----
  $('btnBell').innerHTML = UI.icon('bell') + '<span class="dot" id="bellN" hidden>0</span>';
  $('btnBell').addEventListener('click', () => { location.hash = '#/notifications'; });
  window.refreshBell = async function () {
    try {
      const n = await API.get('/notifications');
      const c = n.filter(x => !x.seen && x.recipient && x.recipient.id === window.ME.id).length;
      $('bellN').textContent = c > 99 ? '99+' : c;
      $('bellN').hidden = !c;
    } catch (e) { /* ignore */ }
  };
  window.refreshBell();
  setInterval(window.refreshBell, 60000);

  // ---- sidebar built from the role-filtered NAV list ----
  const items = NAV.filter(n => n[3].includes(me.role));
  let html = '', grp;
  items.forEach(n => {
    if (n[4] !== grp) { grp = n[4]; if (grp) html += '<div class="grp">' + UI.esc(L(grp)) + '</div>'; }
    html += '<a class="nav-a" href="#/' + n[0] + '" data-r="' + n[0] + '">' + UI.icon(n[2]) + '<span>' + UI.esc(L(n[1])) + '</span></a>';
  });
  $('nav').innerHTML = html;

  if (window.initFeatures2) window.initFeatures2();   // global search button (admin and faculty)

  const shell = $('shell');
  $('btnMenu').addEventListener('click', () => shell.classList.toggle('open'));
  $('scrim').addEventListener('click', () => shell.classList.remove('open'));

  const CUSTOM = { 'result-analysis': 'resultAnalysis', 'fee-defaulters': 'feeDefaulters', progress: 'progress', reports: 'reports', help: 'help', calendar: 'calendar', approvals: 'approvals', uploads: 'uploads', timetable: 'timetable', dashboard: 'dashboard', users: 'users', profile: 'profile', materials: 'materials', 'attendance-report': 'attReport' };

  async function route() {
    shell.classList.remove('open');
    let key = (location.hash || '#/dashboard').replace(/^#\//, '') || 'dashboard';
    let item = items.find(n => n[0] === key);
    if (!item) { key = 'dashboard'; item = items[0]; if (location.hash !== '#/dashboard') history.replaceState(null, '', '#/dashboard'); }
    document.querySelectorAll('.nav-a').forEach(a => a.classList.toggle('active', a.dataset.r === key));
    $('pageTitle').textContent = L(item[1]);
    document.title = L(item[1]) + ' · CollegeDesk';
    const view = $('view');
    view.innerHTML = '<div class="empty">Loading…</div>';
    try {
      if (CUSTOM[key]) await Pages[CUSTOM[key]](view);
      else await Pages.resource(view, key);
    } catch (e) {
      view.innerHTML = '<div class="card"><h3>Something went wrong</h3><p style="color:var(--muted)">' + UI.esc(e.message) + '</p><button class="btn" id="retry">Try again</button></div>';
      $('retry').addEventListener('click', route);
    }
  }
  window.addEventListener('hashchange', route);

  $('btnOut').addEventListener('click', async () => {
    try { await API.post('/auth/logout'); } catch (e) { /* ignore */ }
    location.href = 'index.html';
  });

  $('btnPwd').addEventListener('click', () => UI.modal({
    title: L('Change password'), okText: 'Update password',
    body: '<div class="form"><div class="full"><label>Current password</label><input id="cpOld" type="password"></div>' +
          '<div class="full"><label>New password (min 8 characters)</label><input id="cpNew" type="password"></div></div>',
    onOk: async () => {
      await API.post('/auth/change-password', { currentPassword: $('cpOld').value, newPassword: $('cpNew').value });
      UI.toast('Password changed', 'ok');
    }
  }));

  route();
})();
