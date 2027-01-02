import { useEffect, useState } from 'react';
import c from './config';

const fmt = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

// Discord sends the token back in the URL hash after login
function readToken() {
  const hash = new URLSearchParams(location.hash.slice(1));
  if (hash.get('access_token') && hash.get('state') === sessionStorage.getItem('state')) {
    sessionStorage.setItem('token', hash.get('access_token'));
    history.replaceState(null, '', '/live');
  }
  return sessionStorage.getItem('token');
}

function login() {
  const state = crypto.randomUUID();
  sessionStorage.setItem('state', state);
  location.href = `https://discord.com/oauth2/authorize?${new URLSearchParams({ client_id: c.clientId, response_type: 'token', scope: 'identify guilds', state, redirect_uri: `${location.origin}/live` })}`;
}

export default function Live() {
  const [token, setToken] = useState(readToken);
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');
  const [guild, setGuild] = useState('');
  const api = async (path, body) => {
    const res = await fetch(c.api + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body),
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' } });
    if (res.status === 401) { sessionStorage.removeItem('token'); setToken(null); }
    return res.json();
  };
  useEffect(() => {
    if (!token) return;
    const load = () => api(`/api/state?guild=${guild}`).then(setData).catch(() => setNote('The bot is offline.'));
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [token, guild]);
  const request = async () => {
    if (!query.trim()) return;
    setNote('Adding…');
    try { setNote((await api('/api/request', { query, guild: data?.guild })).message); setQuery(''); }
    catch { setNote('The bot is offline.'); }
  };

  const control = async (action, value) => {
    const res = await api('/api/control', { action, value, guild: data.guild }).catch(() => ({ message: 'The bot is offline.' }));
    setNote(res.message);
    api(`/api/state?guild=${data.guild}`).then(setData);
  };

  if (!token) return (
    <main className="legal"><h1><em>Live player</em></h1><p>See what is playing and request songs.</p>
      <button className="btn" onClick={login}>Log in with Discord</button></main>
  );
  const t = data?.track;
  return (
    <main className="legal">
      <h1><em>Live player</em></h1>
      <p>{data ? `Signed in as ${data.user}` : 'Connecting…'}</p>
      {data?.guilds?.length > 0 && <select aria-label="Server" value={data.guild} onChange={(e) => setGuild(e.target.value)}>
        {data.guilds.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>}
      {data?.guilds?.length === 0 && <p>None of your servers has a music panel yet.</p>}
      <div className="now">
        {t?.art && <img src={t.art} alt="" />}
        <div><h2>{t ? t.title : 'Nothing playing right now'}</h2>
          {t && <><p>{t.artist} · requested by {t.by}</p><progress max={t.duration} value={data.position} /><p>{fmt(data.position)} / {fmt(t.duration)}</p></>}</div>
      </div>
      <div className="controls">
        {[['previous', '⏮', 'Previous'], ['rewind', '⏪', 'Back 10s'], [data?.paused ? 'resume' : 'pause', data?.paused ? '▶' : '⏸', 'Play or pause'], ['forward', '⏩', 'Forward 10s'], ['skip', '⏭', 'Skip'], ['shuffle', '🔀', 'Shuffle'], ['loop', '🔁', 'Loop'], ['stop', '⏹', 'Stop']]
          .map(([action, icon, label]) => <button key={label} title={label} aria-label={label} disabled={!data?.canControl} onClick={() => control(action)}>{icon}</button>)}
        <button aria-label="Volume down" disabled={!data?.canControl} onClick={() => control('volume', data.volume - 10)}>🔉</button>
        <button aria-label="Volume up" disabled={!data?.canControl} onClick={() => control('volume', data.volume + 10)}>🔊</button>
      </div>
      {data && !data.canControl && <p>Join the bot’s voice channel to use the controls.</p>}
      <div className="ask">
        <input value={query} maxLength={300} placeholder="Song name or link" aria-label="Song request"
          onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && request()} />
        <button className="btn" onClick={request}>Request</button>
      </div>
      <p role="status">{note}</p>
      <ol>{data?.queue?.map((q, i) => <li key={i}><code>[ {i + 1} ]</code> {q.title} <small>· {q.by}</small></li>)}</ol>
    </main>
  );
}
