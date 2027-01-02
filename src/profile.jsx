import { useEffect, useState } from 'react';
import { api, getToken, login, logout } from './auth';

const FIELDS = [['bio', 'Bio', 200], ['birthday', 'Birthday (MM-DD)', 5], ['pronouns', 'Pronouns', 30], ['school', 'School', 60], ['color', 'Accent color', 7]];

export default function Profile() {
  const [p, setP] = useState(null);
  const [form, setForm] = useState({});
  const [note, setNote] = useState('');
  useEffect(() => { if (getToken()) api('/api/profile').then((d) => { setP(d); setForm(d); }).catch((e) => setNote(e.message)); }, []);
  if (!getToken()) return (
    <main className="player"><h1><em>Your profile</em></h1><p className="dim">One profile for every server.</p>
      <button className="btn" onClick={() => login('/profile')}>Log in with Discord</button></main>);
  const save = async () => {
    try {
      for (const [key] of FIELDS) if ((form[key] || '') !== (p[key] || '')) setP(await api('/api/profile', { field: key, value: form[key] || '' }));
      setNote('Saved.');
    } catch (e) { setNote(e.message); }
  };
  return (
    <main className="player">
      <h1><em>Your profile</em></h1>
      {p && <div className="panel card" style={{ '--accent': p.color || '#8b5cf6' }}>
        <div className="banner" />
        {p.avatar && <img className="avatar" src={p.avatar} alt="" />}
        <h2>{p.name}</h2><p className="dim">{p.bio || 'No bio yet.'}</p>
        <div className="badges">{p.badges.map((b) => <span key={b}>{b}</span>)}</div>
      </div>}
      {p && <div className="panel form">
        {FIELDS.map(([key, label, max]) => <label key={key}>{label}
          <input type={key === 'color' ? 'color' : 'text'} maxLength={max} value={form[key] || (key === 'color' ? '#8b5cf6' : '')}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}
        <button className="btn" onClick={save}>Save profile</button>
      </div>}
      <p role="status" className="dim">{note} <button className="link" onClick={logout}>Log out</button></p>
    </main>);
}
