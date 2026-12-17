const UI = (() => {
  const ICONS = {
    home: '<path d="M3 12l9-9 9 9"/><path d="M5 10v10h14V10"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0112 0v1"/><path d="M16 4a4 4 0 010 8M22 21v-1a6 6 0 00-4-5.6"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
    bell: '<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
    card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 11h18"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8 14l-2 7 6-3 6 3-2-7"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    building: '<rect x="5" y="3" width="14" height="18"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h6"/>',
    mega: '<path d="M3 11v3l12 5V6z"/><path d="M15 9a3 3 0 010 6M7 15v4"/>',
    ticket: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    out: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
    moon: '<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
    print: '<path d="M7 9V3h10v6M7 17H4v-6h16v6h-3M7 14h10v7H7z"/>'
  };
  const icon = n => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const fmtDate = s => {
    if (!s) return '—';
    const d = s.length === 10 ? new Date(s + 'T00:00:00') : new Date(s);
    return isNaN(d) ? esc(s) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const fmtTime = s => (s ? String(s).slice(0, 5) : '—');
  const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');

  const BADGES = {
    ok: ['PAID', 'APPROVED', 'PRESENT', 'ACTIVE', 'ALL', 'PASS'],
    warn: ['PENDING', 'LATE', 'INACTIVE', 'PENDING APPROVAL'],
    bad: ['REJECTED', 'ABSENT', 'OVERDUE', 'LOCKED', 'FAIL', 'F']
  };
  const badge = t => {
    const u = String(t ?? '').toUpperCase();
    const k = BADGES.ok.includes(u) ? 'ok' : BADGES.warn.includes(u) ? 'warn' : BADGES.bad.includes(u) ? 'bad' : '';
    return '<span class="badge ' + k + '">' + esc(t) + '</span>';
  };

  function toast(msg, type) {
    let box = document.querySelector('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  /** modal({title, body, okText, onOk, wide, hideOk}) - onOk may throw (shown inline) or return false to stay open. */
  function modal(o) {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = '<div class="modal ' + (o.wide ? 'wide' : '') + '" role="dialog" aria-modal="true">' +
      '<header><h3>' + esc(o.title) + '</h3><button class="icon-btn" data-x aria-label="Close">✕</button></header>' +
      '<div class="mb">' + o.body + '<div class="err" data-err hidden style="margin-top:12px"></div></div>' +
      '<footer>' + (o.hideOk ? '' : '<button class="btn" data-x>Cancel</button><button class="btn primary" data-ok>' + esc(o.okText || 'Save') + '</button>') + '</footer></div>';
    document.body.appendChild(ov);
    const api = {
      el: ov,
      close: () => ov.remove(),
      error: m => { const e = ov.querySelector('[data-err]'); e.textContent = m; e.hidden = !m; }
    };
    ov.addEventListener('click', e => { if (e.target === ov || e.target.hasAttribute('data-x')) api.close(); });
    const ok = ov.querySelector('[data-ok]');
    if (ok) ok.addEventListener('click', async () => {
      api.error('');
      ok.disabled = true;
      try { const r = await o.onOk(api); if (r !== false) api.close(); }
      catch (e) { api.error(e.message || 'Something went wrong'); }
      finally { ok.disabled = false; }
    });
    return api;
  }

  const confirmBox = (title, text, okText) => new Promise(res => {
    let done = false;
    const m = modal({ title, body: '<p style="margin:0">' + esc(text) + '</p>', okText: okText || 'Confirm', onOk: () => { done = true; res(true); } });
    new MutationObserver((_, ob) => { if (!document.body.contains(m.el)) { ob.disconnect(); if (!done) res(false); } })
      .observe(document.body, { childList: true });
  });

  return { icon, esc, fmtDate, fmtTime, money, badge, toast, modal, confirm: confirmBox };
})();

try { document.documentElement.dataset.theme = localStorage.getItem('cd_theme') || 'light'; } catch (e) { /* storage blocked */ }

/* Logo for printed documents (inline, so it is there the moment the print dialog opens) */
const Brand = {
  svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 96 96\" role=\"img\" aria-label=\"CollegeDesk logo\"><defs><linearGradient id=\"cd-g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#38BDF8\"/><stop offset=\"0.55\" stop-color=\"#0284C7\"/><stop offset=\"1\" stop-color=\"#0369A1\"/></linearGradient></defs><rect width=\"96\" height=\"96\" rx=\"22\" fill=\"url(#cd-g)\"/><!-- mortarboard --><polygon points=\"48,20 84,37 48,54 12,37\" fill=\"#FFFFFF\"/><path d=\"M29 47.5V62c0 5.2 8.2 9.5 19 9.5s19-4.3 19-9.5V47.5L48 56.2z\" fill=\"#FFFFFF\" fill-opacity=\"0.93\"/><!-- tassel --><path d=\"M80 38.5V60\" stroke=\"#FFFFFF\" stroke-width=\"3.6\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"80\" cy=\"63.5\" r=\"3.9\" fill=\"#FFFFFF\"/><!-- book pages under the cap --><path d=\"M30 79.5c6-2.6 12.4-3.3 18-1.6 5.6-1.7 12-1 18 1.6\" stroke=\"#FFFFFF\" stroke-opacity=\"0.75\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/></svg>",
  get uri() { return 'data:image/svg+xml,' + encodeURIComponent(this.svg); },
  img(px) { return '<img src="' + this.uri + '" width="' + px + '" height="' + px + '" alt="CollegeDesk logo" style="display:inline-block;vertical-align:middle;border-radius:' + Math.round(px * 0.22) + 'px">'; }
};
