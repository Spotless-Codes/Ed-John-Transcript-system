// public/js/api.js
// central API wrapper: change API_BASE if backend is on different host
const API_BASE = '/api';

async function apiFetch(path, opts = {}) {
  const url = API_BASE + path;
  const headers = opts.headers || {};
  if (!opts.noAuth) {
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = 'Bearer ' + token;
  }
  try {
    const res = await fetch(url, Object.assign({ headers, credentials: 'same-origin' }, opts));
    const contentType = res.headers.get('content-type') || '';
    let data = null;
    if (contentType.includes('application/json')) data = await res.json();
    else data = await res.text();
    if (!res.ok) {
      const err = new Error(data && data.message ? data.message : ('HTTP ' + res.status));
      err.status = res.status;
      err.body = data;
      throw err;
    }
    return data;
  } catch (err) {
    throw err;
  }
}

async function apiGet(path) { return apiFetch(path, { method: 'GET' }); }
async function apiPost(path, body, opts = {}) {
  const o = Object.assign({ method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }, opts);
  return apiFetch(path, o);
}
async function apiPut(path, body) { return apiFetch(path, { method: 'PUT', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }); }
async function apiDelete(path){ return apiFetch(path, { method: 'DELETE' }); }

// helper to download binary (pdf) response
async function apiDownloadPdf(path, body) {
  const token = localStorage.getItem('token');
  const res = await fetch(API_BASE + path, {
    method: 'POST',
    headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || 'Failed to download');
  }
  const blob = await res.blob();
  return blob;
}