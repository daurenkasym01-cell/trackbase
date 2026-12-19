import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { usePlayer } from '../player/PlayerContext.jsx';
import { Cover } from './Cover.jsx';
import { ArtistLinks } from './TrackTable.jsx';
import { duration, int, plural } from '../utils/format.js';
import {
  GenresIcon, HeartIcon, HomeIcon, InsightsIcon, AddIcon, LogoIcon,
  NextIcon, PauseIcon, PlayIcon, PrevIcon, SearchIcon, ShuffleIcon, VolumeIcon,
} from './Icons.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  const main = useRef(null);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="app">
      <Sidebar />
      <main className="main" ref={main}>
        <TopBar />
        <Outlet />
      </main>
      <PlayerBar />
    </div>
  );
}

// ---------- Sidebar ----------
function Sidebar() {
  const stats = useApi(() => api.stats(), []);
  const popular = useApi(() => api.popularGenres(4), []);
  const link = ({ isActive }) => (isActive ? 'active' : undefined);

  return (
    <aside className="sidebar">
      <Link to="/" className="logo" aria-label="Trackbase home"><LogoIcon /><span>Trackbase</span></Link>

      <nav className="nav" aria-label="Main">
        <NavLink to="/" end className={link}><HomeIcon /><span>Home</span></NavLink>
        <NavLink to="/search" className={link}><SearchIcon /><span>Search</span></NavLink>
        <NavLink to="/genres" className={link}><GenresIcon /><span>Genres</span></NavLink>
        <NavLink to="/insights" className={link}><InsightsIcon /><span>Insights</span></NavLink>
        <NavLink to="/add" className={link}><AddIcon /><span>Add track</span></NavLink>
      </nav>

      <div className="side-box">
        <span className="label">Popular genres</span>
        {popular.data?.map((g) => (
          <Link key={g.id} className="side-genre" to={`/genre/${encodeURIComponent(g.id)}`}>
            <Cover seed={`genre:${g.id}`} size={48} radius={4} />
            <div>
              <b>{g.name}</b>
              <span>Genre{g.tracks != null && ` · ${plural(g.tracks, 'track')}`}</span>
            </div>
          </Link>
        ))}
        {popular.loading && <div className="skeleton" style={{ height: 200 }} />}
      </div>

      <div className="side-box">
        <span className="label">In the database</span>
        {[['Tracks', 'tracks'], ['Artists', 'artists'], ['Albums', 'albums'], ['Genres', 'genres']].map(([label, key]) => (
          <div className="db-row" key={key}><span>{label}</span><span>{stats.data ? int(stats.data[key]) : '…'}</span></div>
        ))}
      </div>
    </aside>
  );
}

function TopBar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const onSearch = pathname === '/search';
  const [text, setText] = useState(onSearch ? params.get('q') || '' : '');

  useEffect(() => {
    if (onSearch) setText(params.get('q') || '');
  }, [onSearch, params]);
  useEffect(() => {
    if (!onSearch && !text) return;
    const current = params.get('q') || '';
    if (onSearch && text === current) return;
    const t = setTimeout(() => {
      const type = onSearch ? params.get('type') : null;
      const qs = new URLSearchParams({ q: text, ...(type ? { type } : {}) });
      navigate(`/search?${qs}`, { replace: onSearch });
    }, 300);
    return () => clearTimeout(t);

  }, [text]);

  return (
    <div className="topbar">
      <label className="search">
        <SearchIcon />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => !onSearch && !text && navigate('/search')}
          placeholder="Search tracks, artists, albums, genres"
          aria-label="Search tracks, artists, albums, genres"
        />
      </label>
    </div>
  );
}

// ---------- Player bar ----------
function PlayerBar() {
  const p = usePlayer();
  const t = p.current;
  const progressRef = useRef(null);

  const seek = (e) => {
    const box = progressRef.current.getBoundingClientRect();
    p.seek(((e.clientX - box.left) / box.width) * p.length);
  };

  return (
    <footer className="player" aria-label="Player">
      <div className="now">
        {t ? (
          <>
            <Cover seed={`album:${t.album?.id ?? t.id}`} size={64} radius={4} />
            <div className="txt">
              <Link className="t-track ellipsis" style={{ display: 'block', fontWeight: 700 }} to={`/track/${encodeURIComponent(t.id)}`}>{t.name}</Link>
              <ArtistLinks artists={t.artists} />
            </div>
            <button className={`icon-btn heart${p.isLiked(t.id) ? ' on' : ''}`} onClick={() => p.toggleLike(t.id)}
              aria-label={p.isLiked(t.id) ? 'Remove from liked' : 'Like'} aria-pressed={p.isLiked(t.id)}>
              <HeartIcon size={20} filled={p.isLiked(t.id)} />
            </button>
          </>
        ) : (
          <span className="muted">Pick a track to play</span>
        )}
      </div>

      <div className="center">
        <div className="controls">
          <button className="icon-btn" onClick={p.shuffle} aria-label="Shuffle"><ShuffleIcon size={20} /></button>
          <button className="icon-btn" onClick={p.prev} aria-label="Previous"><PrevIcon /></button>
          <button className="play-btn small" onClick={p.toggle} aria-label={p.playing ? 'Pause' : 'Play'} disabled={!t}>
            {p.playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
          </button>
          <button className="icon-btn" onClick={p.next} aria-label="Next"><NextIcon /></button>
        </div>
        <div className="progress">
          <span>{duration(t ? p.position : 0)}</span>
          <div ref={progressRef} className="bar" style={{ cursor: t ? 'pointer' : 'default', height: 6 }} onClick={t ? seek : undefined}
            role="slider" aria-label="Position" aria-valuemin={0} aria-valuemax={p.length} aria-valuenow={p.position}>
            <i style={{ width: t ? `${(p.position / p.length) * 100}%` : 0, background: 'var(--text)' }} />
          </div>
          <span>{t ? duration(p.length) : '0:00'}</span>
        </div>
      </div>

      <div className="volume">
        <VolumeIcon size={20} />
        <input type="range" min="0" max="100" defaultValue="70" aria-label="Volume" />
      </div>
    </footer>
  );
}
