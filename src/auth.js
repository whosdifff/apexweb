import c from './config';
export const getToken = () => sessionStorage.getItem('token');
export const logout = () => { sessionStorage.removeItem('token'); location.href = '/'; };
export function login(next = '/live') {
  const state = crypto.randomUUID();
  sessionStorage.setItem('state', state);
  sessionStorage.setItem('next', next);
  location.href = `https://discord.com/oauth2/authorize?${new URLSearchParams({ client_id: c.clientId, response_type: 'token', scope: 'identify guilds', state, redirect_uri: `${location.origin}/live` })}`;
}
// Discord returns to /live with the token in the URL hash
const hash = new URLSearchParams(location.hash.slice(1));
const expected = sessionStorage.getItem('state');
if (hash.get('access_token') && expected && hash.get('state') === expected) {
  sessionStorage.removeItem('state');
  sessionStorage.setItem('token', hash.get('access_token'));
  location.replace(sessionStorage.getItem('next') || '/live');
}
export async function api(path, body) {
  const res = await fetch(c.api + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' } });
  if (res.status === 401) logout();
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
