import { useEffect, useState } from 'react';
import c from './config';

// Line icons drawn to match the Discord panel
const ICONS = {
  vdown: 'M3 9v6h4l6 5V4L7 9H3zM16 11h6v2h-6z', vup: 'M3 9v6h4l6 5V4L7 9H3zM18 8h2v3h3v2h-3v3h-2v-3h-3v-2h3z',
  previous: 'M4 5h2v14H4zM13 5v14l-7-7zM21 5v14l-7-7z', skip: 'M18 5h2v14h-2zM3 5l7 7-7 7zM11 5l7 7-7 7z',
  play: 'M7 4l13 8-13 8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z', stop: 'M5 5h14v14H5z',
  rewind: 'M11 5v14l-9-7zM21 5v14l-9-7z', forward: 'M3 5l9 7-9 7zM13 5l9 7-9 7z',
  loop: 'M7 7h10v3l4-4-4-4v3H5v6h2zM17 17H7v-3l-4 4 4 4v-3h12v-6h-2z',
  shuffle: 'M7 8c-6 0-6 8 0 8 3 0 4-3 5-4s2-4 5-4c6 0 6 8 0 8-3 0-4-3-5-4S10 8 7 8zm0 2c2 0 3 2 3.500 2-.5 0-1.500 2-3.500 2-3 0-3-4 0-4zm10 0c3 0 3 4 0 4-2 0-3-2-3.500-2 .5 0 1.500-2 3.500-2z',
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} fillRule="evenodd" /></svg>;
const FILTERS = [['off', 'Filters off'], ['bassboost', 'Bass boost'], ['nightcore', 'Nightcore'], ['vaporwave', 'Vaporwave'], ['8d', '8D audio'], ['karaoke', 'Karaoke']];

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
  const button = (action, icon, label, value, main) => (
    <button key={label} className={main ? 'main' : ''} title={label} aria-label={label} disabled={!data?.canControl || !t}
      onClick={() => control(action, value)}><Icon name={icon} /></button>
  );
  return (
    <main className="player">
      <h1><em>Live player</em></h1>
      <p className="dim">{data ? `Signed in as ${data.user}` : 'Connecting…'}</p>
      {data?.guilds?.length > 0 && <select aria-label="Server" value={data.guild} onChange={(e) => setGuild(e.target.value)}>
        {data.guilds.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>}
      {data?.guilds?.length === 0 && <p className="dim">None of your servers has a music panel yet.</p>}

      <div className="deck">
      <div className="panel">
        <div className={`cover ${t ? '' : 'idle'}`}>
          {t?.art ? <img src={t.art.replace('-large.', '-t500x500.')} alt={`Cover of ${t.title}`} />
            : t ? <span>♪</span> : <><div className="flare" /><span>{c.name}</span></>}
        </div>
        <h2>{t ? t.title : 'Nothing playing right now'}</h2>
        {t && <><p className="dim">{t.artist} · requested by {t.by}</p>
          <progress max={t.duration} value={data.position} />
          <div className="times"><span>{fmt(data.position)}</span><span>{fmt(t.duration)}</span></div></>}
        <div className="pad">
          {button('volume', 'vdown', 'Volume down', (data?.volume ?? 60) - 10)}
          {button('previous', 'previous', 'Previous')}
          {data?.paused ? button('resume', 'play', 'Play', undefined, true) : button('pause', 'pause', 'Pause', undefined, true)}
          {button('skip', 'skip', 'Skip')}
          {button('volume', 'vup', 'Volume up', (data?.volume ?? 60) + 10)}
          {button('rewind', 'rewind', 'Back 10 seconds')}
          {button('loop', 'loop', 'Loop')}
          {button('stop', 'stop', 'Stop')}
          {button('shuffle', 'shuffle', 'Shuffle')}
          {button('forward', 'forward', 'Forward 10 seconds')}
        </div>
        <select aria-label="Filter" value="" disabled={!data?.canControl || !t} onChange={(e) => control('filter', e.target.value)}>
          <option value="" disabled>Filters</option>
          {FILTERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <div className="ask">
          <input value={query} maxLength={300} placeholder="Add a song: name or link" aria-label="Song request"
            onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && request()} />
          <button className="btn" onClick={request}>Add song</button>
        </div>
        <p role="status" className="dim">{note || (data && !data.canControl ? 'Join the bot’s voice channel to use the controls.' : '')}</p>
      </div>

      <aside className="queue">
        <h2>Up next <small className="dim">{data?.queue?.length || 0}</small></h2>
        {data?.queue?.length ? <ol>{data.queue.map((q, i) => (
          <li key={i}><code>{i + 1}</code><div><b>{q.title}</b><small className="dim">{q.artist} · {q.by}</small></div><span className="dim">{fmt(q.duration)}</span></li>))}</ol>
          : <p className="dim">The queue is empty. Add a song to fill it.</p>}
      </aside>
      </div>
    </main>
  );
}
