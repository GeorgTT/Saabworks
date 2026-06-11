// Dev/prod-aware API base. In dev on localhost, talk to Node directly.
// In prod (served from VPS/Nginx), use same-origin and let Nginx proxy.
const hostname = window.location.hostname;
export const API_BASE = (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1')
  ? 'http://localhost:5050'
  : '';

export async function apiPost(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body ?? {}),
    });

    return await res.json();
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  return await res.json();
}

export async function apiPut(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });

  return await res.json();
}

export async function apiDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });

  return await res.json();
}
