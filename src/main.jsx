import { createRoot } from 'react-dom/client';
import { useEffect, useRef } from 'react';
import c from './config';
import { privacy, terms } from './legal';
import Live from './live';
import Profile from './profile';
import commands from './commands.json';
import './style.css';

const features = [
  ['Music', 'A button panel with now-playing artwork, a queue, loop and study moods.', '/play lofi beats'],
  ['Class reminders', 'Save your timetable once. Get a DM, or a ping with a private view button.', '/class add'],
  ['Help tickets', 'One tap opens a private thread with your moderators.', '/setup-tickets'],
  ['Server care', 'Clear messages and time out members without leaving the chat.', '/purge 20'],
  ['Breaks', 'Flip a coin or play rock paper scissors between study blocks.', '/rps rock'],
];

// Drives the scroll effects: a --scroll variable and .in on visible elements
function useScroll() {
  useEffect(() => {
    const onScroll = () => document.documentElement.style.setProperty('--scroll', window.scrollY);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.2 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);
}

function Stars() {
  const ref = useRef(null);
  if (!ref.current) ref.current = Array.from({ length: 3 }, (_, layer) =>
    Array.from({ length: 60 - layer * 15 }, () => `${Math.random() * 100}vw ${Math.random() * 200}vh 0 ${layer * 0.5}px #fff`).join(','));
  return ref.current.map((shadow, i) => <div key={i} className="stars" style={{ '--speed': (i + 1) * 0.12, boxShadow: shadow }} />);
}

function Home() {
  return (<>
    <header className="hero">
      <div className="system" aria-hidden="true">
        <div className="planet" />
        <div className="ring r1"><i /></div><div className="ring r2"><i /></div>
      </div>
      <h1><span>{c.name}</span></h1>
      <p>A Discord bot that keeps your study server in tune and on time.</p>
      <a className="btn" href={c.invite}>Add to Discord</a>
    </header>
    <div className="marquee" aria-hidden="true"><div>{'Music ✦ Reminders ✦ Focus ✦ '.repeat(12)}</div></div>
    <section className="steps reveal">
      {[['1', 'Invite', 'Add the bot to your server.'], ['2', 'Set up', 'Run /setup-music.'], ['3', 'Study', 'Play music and save your classes.']].map(([n, t, d]) => (
        <div key={n}><b>{n}</b><h3>{t}</h3><p>{d}</p></div>))}
    </section>
    <main className="features" id="features">
      <h2 className="reveal"><em>What it does</em></h2>
      {features.map(([title, text, cmd]) => (
        <article key={title} className="reveal">
          <h3>{title}</h3><p>{text}</p><code>{cmd}</code>
        </article>))}
    </main>
    <section className="end reveal">
      <h2><em>Ready for liftoff?</em></h2>
      <a className="btn" href={c.invite}>Add to Discord</a>
    </section>
  </>);
}

const Legal = ({ doc }) => (
  <main className="legal">
    <h1><em>{doc.title}</em></h1>
    <p>Last updated {c.updated}</p>
    {doc.sections.map(([h, body]) => <section key={h} className="reveal"><h2>{h}</h2><p>{body}</p></section>)}
  </main>
);

const Commands = () => (
  <main className="legal">
    <h1><em>Commands</em></h1>
    {Object.entries(commands).map(([category, list]) => (
      <section key={category}><h2>{category}</h2>
        {list.map(([name, about]) => <p key={name}><code>/{name}</code> {about}</p>)}</section>))}
  </main>
);

function App() {
  useScroll();
  const path = window.location.pathname.replace(/\/$/, '');
  const page = path === '/live' ? <Live /> : path === '/profile' ? <Profile /> : path === '/commands' ? <Commands /> : path === '/privacy' ? <Legal doc={privacy} /> : path === '/terms' ? <Legal doc={terms} /> : <Home />;
  return (<>
    <Stars />
    <nav><a href="/"><b>{c.name}</b></a><div><a href="/live">Live</a><a href="/commands">Commands</a><a href="/profile">Profile</a><a href="/#features">Features</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></div></nav>
    {page}
    <footer><span>© 2027 {c.owner}</span><a href={`mailto:${c.email}`}>{c.email}</a></footer>
  </>);
}
createRoot(document.getElementById('root')).render(<App />);
