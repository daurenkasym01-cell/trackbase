import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { Avatar, Cover, coverColor } from '../components/Cover.jsx';
import { TrackTable } from '../components/TrackTable.jsx';
import { Async, Empty, FeatureBars, Page, PageHeader, Section, StatTile, fixed, int, plural } from '../components/ui.jsx';

export default function Genre() {
  const { id } = useParams();
  const state = useApi(() => api.genre(id), [id]);

  return (
    <Page color={coverColor(`genre:${id}`)}>
      <Async state={state}>
        {(g) => (
          <>
            <PageHeader kind="Genre" title={g.name} art={<Cover seed={`genre:${g.id}`} size={200} label={g.name} />} />
            <div className="content">
              <div className="tiles">
                <StatTile value={int(g.tracks)} label="tracks" />
                <StatTile value={fixed(g.avg_popularity)} label="average popularity" />
                <StatTile
                  value={g.hits == null ? '—' : `${int(g.hits)} (${fixed(g.hits_share)}%)`}
                  label="hits (popularity ≥ 70)"
                />
              </div>

              <Section title="Audio profile" note="average of the genre's tracks">
                {g.audio ? (
                  <FeatureBars items={[
                    ['Danceability', g.audio.danceability],
                    ['Energy', g.audio.energy],
                    ['Valence', g.audio.valence],
                  ]} />
                ) : <Empty>No audio data.</Empty>}
              </Section>

              <Section title="Top tracks">
                <TrackTable tracks={g.top_tracks} />
              </Section>

              <Section title="Artists in this genre" note="most tracks">
                {g.artists.length ? (
                  <div style={{ maxWidth: 560 }}>
                    {g.artists.map((a) => (
                      <div className="list-row" key={a.id}>
                        <Avatar seed={`artist:${a.id}`} size={40} />
                        <Link className="name" to={`/artist/${encodeURIComponent(a.id)}`}>{a.name}</Link>
                        <span className="muted">{plural(a.tracks, 'track')}</span>
                      </div>
                    ))}
                  </div>
                ) : <Empty>No artists.</Empty>}
              </Section>
            </div>
          </>
        )}
      </Async>
    </Page>
  );
}
