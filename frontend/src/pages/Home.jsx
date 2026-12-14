import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { usePlayer } from '../player/PlayerContext.jsx';
import { Cover } from '../components/Cover.jsx';
import { ArtistLinks } from '../components/TrackTable.jsx';
import { ArtistCard, Async, GenreCard, Page, Section } from '../components/ui.jsx';

export default function Home() {
  const state = useApi(() => api.home(), []);
  const player = usePlayer();

  return (
    <Page color="#2f4568">
      <Async state={state}>
        {(d) => (
          <div className="content">
            <h1 className="h-artist" style={{ fontSize: 44 }}>Top charts</h1>

            <div className="chart-grid">
              {d.top_tracks.map((t) => (
                <div key={t.id} className="chart-item" onDoubleClick={() => player.play(t, d.top_tracks)}>
                  <button onClick={() => player.play(t, d.top_tracks)} aria-label={`Play ${t.name}`} style={{ display: 'block' }}>
                    <Cover seed={`album:${t.album?.id ?? t.id}`} size={80} radius={0} />
                  </button>
                  <div className="txt">
                    <Link className="ellipsis" to={`/track/${encodeURIComponent(t.id)}`}><b>{t.name}</b></Link>
                    <ArtistLinks artists={t.artists} />
                  </div>
                  <span className="score" title="Popularity">{t.popularity}</span>
                </div>
              ))}
            </div>

            <Section title="Most popular genres" note="by average track popularity (Q1)">
              <div className="card-row">
                {d.top_genres.map((g) => <GenreCard key={g.id} genre={g} />)}
              </div>
            </Section>

            <Section title="Artists with the highest average popularity" note="artists with 10+ tracks">
              <div className="card-row">
                {d.top_artists.map((a) => <ArtistCard key={a.id} artist={a} />)}
              </div>
            </Section>
          </div>
        )}
      </Async>
    </Page>
  );
}
