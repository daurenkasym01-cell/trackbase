import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { Avatar, Cover } from '../components/Cover.jsx';
import { ArtistLinks, TrackTable } from '../components/TrackTable.jsx';
import { AlbumCard, ArtistCard, Async, Empty, GenreCard, GenreChips, Page, Section, plural } from '../components/ui.jsx';

const TABS = [
  ['all', 'All'],
  ['tracks', 'Tracks'],
  ['artists', 'Artists'],
  ['albums', 'Albums'],
  ['genres', 'Genres'],
];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') || '').trim();
  const type = params.get('type') || 'all';
  const state = useApi(() => (q ? api.search(q, type) : Promise.resolve(null)), [q, type]);

  const setType = (t) => setParams(t === 'all' ? { q } : { q, type: t }, { replace: true });

  return (
    <Page color="#1f1f1f">
      <div className="content">
        <div className="chips" role="tablist" aria-label="Result type">
          {TABS.map(([key, label]) => (
            <button key={key} role="tab" aria-selected={type === key}
              className={`chip${type === key ? ' active' : ''}`} onClick={() => setType(key)}>
              {label}
            </button>
          ))}
        </div>

        {!q ? (
          <BrowseAll />
        ) : (
          <Async state={state}>
            {(d) => <Results data={d} type={type} q={q} />}
          </Async>
        )}
      </div>
    </Page>
  );
}

// Empty query: show all genres to browse, as Spotify does.
function BrowseAll() {
  const state = useApi(() => api.genres(), []);
  return (
    <Section title="Browse all genres">
      <Async state={state}>
        {(genres) => <div className="card-row">{genres.map((g) => <GenreCard key={g.id} genre={g} />)}</div>}
      </Async>
    </Section>
  );
}

function Results({ data, type, q }) {
  if (!data) return null;
  const nothing = !data.tracks.length && !data.artists.length && !data.albums.length && !data.genres.length;
  if (nothing)
    return (
      <div className="state" style={{ padding: '24px 0' }}>
        <h2>No results for “{q}”</h2>
        <p>Check the spelling or try fewer words.</p>
      </div>
    );

  if (type === 'tracks') return <TrackTable tracks={data.tracks} />;
  if (type === 'artists')
    return data.artists.length ? (
      <div className="card-row">
        {data.artists.map((a) => <ArtistCard key={a.id} artist={a} sub={<span>Artist</span>} />)}
      </div>
    ) : <Empty>No artists.</Empty>;
  if (type === 'albums')
    return data.albums.length ? (
      <div className="card-row">{data.albums.map((al) => <AlbumCard key={al.id} album={al} showArtist />)}</div>
    ) : <Empty>No albums.</Empty>;
  if (type === 'genres')
    return data.genres.length ? (
      <div className="card-row">{data.genres.map((g) => <GenreCard key={g.id} genre={g} />)}</div>
    ) : <Empty>No genres.</Empty>;

  return (
    <>
      <div className="search-top">
        <Section title="Top result">{data.top ? <TopResult top={data.top} /> : <Empty>—</Empty>}</Section>
        <Section title="Songs">
          <TrackTable tracks={data.tracks.slice(0, 5)} showHeader={false} />
        </Section>
      </div>
      {data.artists.length > 1 && (
        <Section title="Artists">
          <div className="card-row">
            {data.artists.slice(0, 5).map((a) => <ArtistCard key={a.id} artist={a} sub={<span>Artist</span>} />)}
          </div>
        </Section>
      )}
      {data.albums.length > 0 && (
        <Section title="Albums">
          <div className="card-row">{data.albums.slice(0, 5).map((al) => <AlbumCard key={al.id} album={al} showArtist />)}</div>
        </Section>
      )}
      {data.genres.length > 0 && <Section title="Genres"><GenreChips genres={data.genres} /></Section>}
    </>
  );
}

function TopResult({ top }) {
  const isArtist = top.kind === 'artist';
  const to = `/${top.kind}/${encodeURIComponent(top.id)}`;
  return (
    <Link className="top-result" to={to}>
      {isArtist ? <Avatar seed={`artist:${top.id}`} size={140} /> : <Cover seed={`album:${top.id}`} size={140} />}
      <h2 className="h-page" style={{ fontSize: 40 }}>{top.name}</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className="tag">{isArtist ? 'Artist' : top.kind[0].toUpperCase() + top.kind.slice(1)}</span>
        {isArtist && top.tracks != null && <span className="muted">{plural(top.tracks, 'track')} in the database</span>}
        {top.artists && <ArtistLinks artists={top.artists} />}
      </div>
    </Link>
  );
}
