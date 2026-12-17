(function () {
  const PORTALS = {
    student: { label: 'USN or email', hint: 'Demo: student1 / Student@123 (or 1CS22CS001A)' },
    faculty: { label: 'Employee code or email', hint: 'Demo: faculty1 / Faculty@123 (or EMP001)' },
    admin: { label: 'Username or email', hint: 'Demo: admin / Admin@123' }
  };
  let portal = 'student';
  const $ = id => document.getElementById(id);

  function setPortal(p) {
    portal = p;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
    $('idLabel').textContent = PORTALS[p].label;
    $('hint').textContent = PORTALS[p].hint;
    $('hint').hidden = (window.APP_CONFIG && window.APP_CONFIG.SHOW_DEMO_HINTS === false);   // hide the demo-password hint on a public site
    $('loginErr').hidden = true;
  }
  document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => setPortal(b.dataset.p)));
  setPortal('student');

  // already signed in? go straight to the app
  if (!/^#reset=/.test(location.hash)) API.get('/auth/me').then(() => { location.href = 'app.html'; }).catch(() => {});

  $('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('loginErr'), btn = $('loginBtn');
    err.hidden = true;
    const identifier = $('identifier').value.trim(), password = $('password').value;
    if (!identifier || !password) { err.textContent = 'Enter your login and password.'; err.hidden = false; return; }
    btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      await API.post('/auth/login', { identifier, password, portal });
      location.href = 'app.html';
    } catch (ex) {
      err.textContent = ex.message; err.hidden = false;
    } finally { btn.disabled = false; btn.textContent = 'Sign in'; }
  });

  // ---- forgot / reset password ----
  $('forgotBtn').addEventListener('click', () => {
    UI.modal({
      title: 'Reset password',
      okText: 'Send reset link',
      body: '<div class="form"><div class="full"><label>Registered email</label><input id="fpEmail" type="email" placeholder="name@college.edu"></div></div>' +
            '<p style="color:var(--muted);font-size:13px;margin:12px 0 0">Already have a token? <a href="#" id="haveTok">Enter it here</a>.</p>',
      onOk: async m => {
        const email = document.getElementById('fpEmail').value.trim();
        if (!email) throw new Error('Enter your email');
        await API.post('/auth/forgot-password', { email });
        UI.toast('If that email is registered, reset instructions were sent.', 'ok');
      }
    });
    setTimeout(() => {
      const l = document.getElementById('haveTok');
      if (l) l.addEventListener('click', ev => { ev.preventDefault(); document.querySelector('.overlay').remove(); resetModal(); });
    }, 0);
  });

  function resetModal(prefill) {
    UI.modal({
      title: 'Set a new password', okText: 'Update password',
      body: '<div class="form"><div class="full"><label>Reset token</label><input id="rtTok" value="' + UI.esc(prefill || '') + '"></div>' +
            '<div class="full"><label>New password (min 8 characters)</label><input id="rtPw" type="password"></div></div>',
      onOk: async () => {
        await API.post('/auth/reset-password', { token: document.getElementById('rtTok').value.trim(), newPassword: document.getElementById('rtPw').value });
        UI.toast('Password updated. You can sign in now.', 'ok');
      }
    });
  }

  // ---- sign up ----
  $('signupBtn').addEventListener('click', async () => {
    let depts = [], deptErr = '';
    try { depts = await API.get('/departments'); } catch (e) { deptErr = e.message; }
    const opts = depts.map(d => '<option value="' + d.id + '">' + UI.esc(d.name) + '</option>').join('');
    UI.modal({
      title: 'Create an account', okText: 'Register', wide: true,
      body: '<div class="form">' +
        '<div><label>I am a</label><select id="suRole"><option value="STUDENT">Student</option><option value="FACULTY">Faculty</option></select></div>' +
        '<div><label>Full name</label><input id="suName"></div>' +
        '<div><label>Email</label><input id="suEmail" type="email"></div>' +
        '<div><label>Password (min 8)</label><input id="suPw" type="password"></div>' +
        '<div><label id="suIdL">USN</label><input id="suId"></div>' +
        '<div><label>Department</label><select id="suDept"><option value="">Select…</option>' + opts + '</select></div>' +
        '<div><label>Phone</label><input id="suPhone"></div>' +
        '</div><p id="suNote" style="color:var(--muted);font-size:13px;margin:12px 0 0"></p>',
      onOk: async () => {
        const role = document.getElementById('suRole').value, id = document.getElementById('suId').value.trim();
        const body = {
          role, fullName: document.getElementById('suName').value.trim(), email: document.getElementById('suEmail').value.trim(),
          password: document.getElementById('suPw').value, phone: document.getElementById('suPhone').value.trim() || null,
          departmentId: Number(document.getElementById('suDept').value) || null,
          usn: role === 'STUDENT' ? id : null, employeeCode: role === 'FACULTY' ? id : null, semester: role === 'STUDENT' ? 1 : null
        };
        if (!body.fullName || !body.email || !body.password || !id || !body.departmentId) throw new Error('Fill in all required fields');
        await API.post('/auth/signup', body);
        UI.toast(role === 'FACULTY' ? 'Registered. An admin must approve your account first.' : 'Registered. You can sign in now.', 'ok');
      }
    });
    const role = document.getElementById('suRole'), note = document.getElementById('suNote');
    const sync = () => {
      const f = role.value === 'FACULTY';
      document.getElementById('suIdL').textContent = f ? 'Employee code' : 'USN';
      note.textContent = f ? 'Faculty accounts become active after an administrator approves them.' : '';
    };
    role.addEventListener('change', sync); sync();
    if (deptErr || !depts.length) {
      note.style.color = 'var(--bad)';
      note.textContent = 'Could not load the department list' + (deptErr ? ' (' + deptErr + ')' : '') + '. Make sure the latest backend is running, then close this window and try again.';
    }
  });

  // link from the reset email:  index.html#reset=TOKEN
  const rm = /^#reset=([A-Za-z0-9-]+)$/.exec(location.hash);
  if (rm) { history.replaceState(null, '', location.pathname); resetModal(rm[1]); }
})();
