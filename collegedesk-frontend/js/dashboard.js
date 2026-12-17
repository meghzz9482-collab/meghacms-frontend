Pages.dashboard = async function (root) {
  const me = window.ME, hr = new Date().getHours();
  const hello = '<h2 style="margin-bottom:16px">' + UI.esc(L(hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening')) + ', ' + UI.esc((me.fullName || '').split(' ')[0]) + '</h2>';
  const cc = (t, inner) => '<div class="card chart"><h3>' + UI.esc(L(t)) + '</h3>' + inner + '</div>';
  const S = (l, v, s, href, hl) => stat(L(l), v, s, href, hl);

  if (me.role === 'ADMIN') {
    const [s, an, ev, studs, fees, res] = await Promise.all([API.get('/admin/stats'), API.get('/announcements'), API.get('/events'), API.get('/students'), API.get('/fee-payments'), API.get('/exam-results')]);
    const byDept = {};
    studs.forEach(x => { const k = x.department ? x.department.code : '?'; byDept[k] = (byDept[k] || 0) + 1; });
    const paid = fees.filter(f => f.status === 'PAID').reduce((a, f) => a + Number(f.amount || 0), 0);
    const due = fees.filter(f => f.status !== 'PAID').reduce((a, f) => a + Number(f.amount || 0), 0);
    const dm = {};
    res.forEach(r => { const d = r.exam && r.exam.subject && r.exam.subject.department ? r.exam.subject.department.code : '?'; const x = dm[d] = dm[d] || [0, 0]; x[0] += Number(r.marks || 0); x[1] += Number((r.exam && r.exam.maxMarks) || 0); });
    root.innerHTML = hello + '<div class="grid g4">' +
      S('Students', s.students, '', '#/students') + S('Faculty', s.faculty, '', '#/faculty') + S('Departments', s.departments, s.courses + ' courses', '#/departments') +
      S('Subjects', s.subjects, s.sections + ' sections', '#/subjects') + S('Faculty approvals', s.pendingFacultyApprovals, 'awaiting review', '#/approvals', s.pendingFacultyApprovals > 0) +
      S('Leave requests', s.pendingLeaveRequests, 'pending', '#/leave-requests', s.pendingLeaveRequests > 0) + S('Pending fees', s.pendingFees, 'payments due', '#/fee-payments') +
      S('Exams', s.exams, s.classrooms + ' classrooms', '#/exams') + '</div>' +
      '<div class="grid g2" style="margin-top:16px">' +
      cc('Students per department', Charts.columns(Object.keys(byDept).sort().map(k => ({ label: k, value: byDept[k] })))) +
      cc('Fee collection', Charts.donut([{ label: 'Collected ' + UI.money(paid), value: paid, color: '#16A34A' }, { label: 'Pending ' + UI.money(due), value: due, color: '#D97706' }])) +
      cc('Average result by department', Charts.columns(Object.keys(dm).sort().map(k => ({ label: k, value: dm[k][1] ? Math.round(dm[k][0] * 100 / dm[k][1]) : 0 })), { fmt: v => v + '%' })) +
      listCard(L('Recent announcements'), annItems(an), '#/announcements') + listCard(L('Upcoming events'), evItems(ev), '#/events') + '</div>';
    return;
  }

  if (me.role === 'FACULTY') {
    const [tt, lv, as, an, ev] = await Promise.all([API.get('/timetable'), API.get('/leave-requests'), API.get('/assignments'), API.get('/announcements'), API.get('/events')]);
    const mine = tt.filter(x => x.faculty && x.faculty.id === me.facultyId), today = classItems(mine);
    const pend = lv.filter(x => x.status === 'PENDING').length;
    root.innerHTML = hello + '<div class="grid g4">' + S('Classes today', today.length, '', '#/timetable') + S('Weekly classes', mine.length, '', '#/timetable') +
      S('Leave requests', pend, 'awaiting review', '#/leave-requests', pend > 0) + S('Assignments', as.length, 'posted', '#/assignments') + '</div>' +
      '<div class="grid g2" style="margin-top:16px">' + cc('Classes per day', Charts.columns(DAYS.map(d => ({ label: d.slice(0, 3), value: mine.filter(x => x.dayOfWeek === d).length })))) +
      listCard(L("Today's classes"), today, '#/timetable') + listCard(L('Announcements'), annItems(an), '#/announcements') + listCard(L('Upcoming events'), evItems(ev), '#/events') + '</div>';
    return;
  }

  const [att, fees, res, tt, an, ev, nt] = await Promise.all([API.get('/attendance'), API.get('/fee-payments'), API.get('/exam-results'), API.get('/timetable'), API.get('/announcements'), API.get('/events'), API.get('/notifications')]);
  const present = att.filter(a => a.present).length, pct = att.length ? Math.round(present * 100 / att.length) : 0;
  const due = fees.filter(f => f.status !== 'PAID'), dueAmt = due.reduce((s, f) => s + Number(f.amount || 0), 0);
  const marks = res.reduce((s, r) => s + Number(r.marks || 0), 0), max = res.reduce((s, r) => s + Number((r.exam && r.exam.maxMarks) || 0), 0);
  const bySub = {};
  att.forEach(a => { const k = a.subject.name; bySub[k] = bySub[k] || [0, 0]; bySub[k][1]++; if (a.present) bySub[k][0]++; });
  const bars = Object.keys(bySub).sort().map(k => { const p = Math.round(bySub[k][0] * 100 / bySub[k][1]);
    return '<div class="bar-row"><span>' + UI.esc(k) + '</span><div class="bar"><i class="' + (p < 65 ? 'low' : p < 75 ? 'mid' : '') + '" style="width:' + p + '%"></i></div><b>' + p + '%</b></div>'; }).join('');
  const ms = {};
  res.forEach(r => { const k = r.exam && r.exam.subject ? r.exam.subject.name : '?'; const x = ms[k] = ms[k] || [0, 0]; x[0] += Number(r.marks || 0); x[1] += Number((r.exam && r.exam.maxMarks) || 0); });
  const unread = nt.filter(n => !n.seen).length;
  root.innerHTML = hello + '<div class="grid g4">' + S('Attendance', pct + '%', present + ' of ' + att.length + ' classes', '#/attendance', pct < 75 && att.length > 0) +
    S('Average score', max ? Math.round(marks * 100 / max) + '%' : '—', res.length + ' results', '#/exam-results') + S('Fees due', UI.money(dueAmt), due.length + ' pending', '#/fee-payments', due.length > 0) +
    S('Notifications', unread, 'unread', '#/notifications') + '</div>' +
    '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>' + UI.esc(L('Attendance by subject')) + '</h3>' + (bars || '<div class="empty" style="padding:20px">No attendance yet</div>') + '</div>' +
    cc('Marks by subject', Charts.columns(Object.keys(ms).sort().map(k => ({ label: k.slice(0, 9), value: ms[k][1] ? Math.round(ms[k][0] * 100 / ms[k][1]) : 0 })), { fmt: v => v + '%' })) +
    listCard(L("Today's classes"), classItems(tt.filter(x => x.section && x.section.id === me.sectionId)), '#/timetable') +
    listCard(L('Announcements'), annItems(an), '#/announcements') + listCard(L('Upcoming events'), evItems(ev), '#/events') + '</div>';
};
