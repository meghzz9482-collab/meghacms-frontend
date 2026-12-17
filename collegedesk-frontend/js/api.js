const API = (() => {
  const base = (window.APP_CONFIG && window.APP_CONFIG.API_BASE) || '';
  const api = { base, onUnauth: null };

  async function send(method, path, body, isForm) {
    let res;
    try {
      res = await fetch(base + '/api/v1' + path, {
        method,
        credentials: 'include',            // sends the JSESSIONID session cookie
        headers: body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {},
        body: body === undefined ? undefined : (isForm ? body : JSON.stringify(body))
      });
    } catch (e) {
      throw new Error('Cannot reach the server. Check that the backend is running.');
    }
    return res;
  }

  async function request(method, path, body, isForm) {
    const res = await send(method, path, body, isForm);
    let json = null;
    try { json = await res.json(); } catch (e) { /* empty body */ }
    if (res.status === 401 && path !== '/auth/login' && api.onUnauth) api.onUnauth();
    if (!res.ok || (json && json.success === false)) {
      throw new Error((json && json.message) || 'Request failed (' + res.status + ')');
    }
    return json ? json.data : null;
  }

  api.get = p => request('GET', p);
  api.post = (p, b) => request('POST', p, b === undefined ? {} : b);
  api.put = (p, b) => request('PUT', p, b === undefined ? {} : b);
  api.patch = (p, b) => request('PATCH', p, b === undefined ? {} : b);
  api.del = p => request('DELETE', p);
  api.upload = (p, formData) => request('POST', p, formData, true);   // multipart: browser sets the boundary

  /** Downloads a protected file (the session cookie is sent) and saves it with the given name. */
  api.download = async (path, filename) => {
    const res = await send('GET', path);
    if (!res.ok) {
      let m = 'Download failed';
      try { m = (await res.json()).message || m; } catch (e) { /* not json */ }
      throw new Error(m);
    }
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename || 'download';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return api;
})();
