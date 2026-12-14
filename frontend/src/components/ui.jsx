import { Link } from 'react-router-dom';
import { Avatar, Cover } from './Cover.jsx';
import { PlayIcon } from './Icons.jsx';
import { fixed, int, plural } from '../utils/format.js';

// ---------- Loading / error / empty ----------
export function Skeleton({ height = 200 }) {
  return (
    <div className="content" aria-busy="true" aria-label="Loading">
      <div className="skeleton" style={{ height: 48, width: '40%' }} />
      <div className="skeleton" style={{ height }} />
      <div className="skeleton" style={{ height: height * 0.7 }} />
    </div>
  );
}

export function ErrorState({ error }) {
  if (error?.status === 404)
    return (
      <div className="state">
        <h2>Not found</h2>
        <p>There is no such item in the database.</p>
        <Link className="chip" to="/">Go home</Link>
      </div>
    );
  return (
    <div className="state" role="alert">
      <h2>Could not load the data</h2>
      <p>{error?.message || 'The server did not answer.'}</p>
      <button className="chip" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}

export const Empty = ({ children }) => <p className="muted" style={{ margin: 0 }}>{children}</p>;

// Shows a skeleton while loading, an error if the request failed, else children(data).
export function Async({ state, skeletonHeight, children }) {
  if (state.loading) return <Skeleton height={skeletonHeight} />;
  if (state.error) return <ErrorState error={state.error} />;
  return children(state.data);
}

// ---------- Page frame with the coloured gradient behind the header ----------
export function Page({ color = '#2b2b2b', children }) {
  return (
    <div className="page" style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${color} 70%, #121212) 0px, var(--bg) 440px)` }}>
      {children}
    </div>
  );
}

export function PageHeader({ kind, title, art, meta, size = 'artist', children }) {
  return (
    <header className="page-header">
      {art}
      <div className="info">
        <span className="label">{kind}</span>
        <h1 className={size === 'artist' ? 'h-artist' : 'h-album'}>{title}</h1>
        {meta && <div className="meta">{meta}</div>}
        {children}
      </div>
    </header>
  );
}

export function Section({ title, note, children }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2 className="h-section">{title}</h2>
        {note && <small>{note}</small>}
      </div>
      {children}
    </section>
  );
}

export function PlayButton({ onClick, label = 'Play', small }) {
  return (
    <button className={`play-btn${small ? ' small' : ''}`} onClick={onClick} aria-label={label}>
      <PlayIcon size={small ? 20 : 28} />
    </button>
  );
}

// ---------- Bars and tiles ----------
export function Bar({ value, max = 1, kind = '' }) {
  const pct = value == null ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return <div className={`bar ${kind}`}><i style={{ width: `${pct}%` }} /></div>;
}

export function StatTile({ value, label }) {
  return <div className="tile"><b>{value}</b><span>{label}</span></div>;
}

export function FeatureBars({ items }) {
  return (
    <div className="features">
      {items.map(([name, v]) => (
        <FeatureRow key={name} name={name} value={v} />
      ))}
    </div>
  );
}
const FeatureRow = ({ name, value }) => (
  <>
    <span>{name}</span>
    <Bar value={value} kind="thick" />
    <span className="val">{fixed(value, 2)}</span>
  </>
);

// ---------- Cards ----------
export function GenreCard({ genre }) {
  return (
    <Link className="card" to={`/genre/${encodeURIComponent(genre.id)}`}>
      <div className="cover-wrap"><Cover seed={`genre:${genre.id}`} fluid /></div>
      <b className="ellipsis">{genre.name}</b>
      {genre.tracks != null && <span>{plural(genre.tracks, 'track')}</span>}
      {genre.avg_popularity != null && <span>avg popularity {fixed(genre.avg_popularity)}</span>}
    </Link>
  );
}

export function ArtistCard({ artist, sub }) {
  return (
    <Link className="card" to={`/artist/${encodeURIComponent(artist.id)}`}>
      <div className="cover-wrap"><Avatar seed={`artist:${artist.id}`} fluid /></div>
      <b className="ellipsis">{artist.name}</b>
      {sub ?? (
        <>
          {artist.avg_popularity != null && <span>avg popularity {fixed(artist.avg_popularity)}</span>}
          {artist.tracks != null && <span>{plural(artist.tracks, 'track')}</span>}
        </>
      )}
    </Link>
  );
}

export function AlbumCard({ album, showArtist }) {
  return (
    <Link className="card" to={`/album/${encodeURIComponent(album.id)}`}>
      <div className="cover-wrap"><Cover seed={`album:${album.id}`} fluid /></div>
      <b className="ellipsis">{album.name}</b>
      {showArtist && album.artist && <span className="ellipsis">{album.artist.name}</span>}
      {showArtist ? <span>Album</span> : (
        <>
          {album.tracks != null && <span>{plural(album.tracks, 'track')}</span>}
          {album.avg_popularity != null && <span>avg popularity {fixed(album.avg_popularity)}</span>}
        </>
      )}
    </Link>
  );
}

export function GenreChips({ genres }) {
  if (!genres?.length) return <Empty>No genres.</Empty>;
  return (
    <div className="chips">
      {genres.map((g) => (
        <Link key={g.id} className="chip small" to={`/genre/${encodeURIComponent(g.id)}`}>{g.name}</Link>
      ))}
    </div>
  );
}

export { int, fixed, plural };
