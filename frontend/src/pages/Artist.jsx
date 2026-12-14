import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { usePlayer } from '../player/PlayerContext.jsx';
import { Avatar, avatarColor } from '../components/Cover.jsx';
import { TrackTable } from '../components/TrackTable.jsx';
import { AlbumCard, Async, Empty, GenreChips, Page, PageHeader, PlayButton, Section, fixed, int } from '../components/ui.jsx';

export default function Artist() {
  const { id } = useParams();
  const state = useApi(() => api.artist(id), [id]);
  const player = usePlayer();
  const [following, setFollowing] = useState(false);

  return (
    <Page color={avatarColor(`artist:${id}`)}>
      <Async state={state}>
        {(a) => (
          <>
            <PageHeader
              kind="Artist"
              title={a.name}
              art={<Avatar seed={`artist:${a.id}`} size={220} label={a.name} />}
              meta={
                <>
                  <b>{int(a.tracks)}</b> tracks · <b>{int(a.albums_count)}</b> albums as main artist ·{' '}
                  <b>{int(a.genres_count)}</b> genres · avg popularity <b>{fixed(a.avg_popularity)}</b>
                </>
              }
            />
            <div className="actions">
              <PlayButton label={`Play ${a.name}`} onClick={() => a.top_tracks[0] && player.play(a.top_tracks[0], a.top_tracks)} />
              <button className="outline-btn" onClick={() => setFollowing(!following)} aria-pressed={following}>
                {following ? 'Following' : 'Follow'}
              </button>
            </div>
            <div className="content">
              <Section title="Popular tracks" note="ORDER BY popularity DESC">
                <TrackTable tracks={a.top_tracks} />
              </Section>
              <Section title="Albums" note="where the artist is the main artist">
                {a.albums.length ? (
                  <div className="card-row">{a.albums.map((al) => <AlbumCard key={al.id} album={al} />)}</div>
                ) : <Empty>No albums where this artist is the main artist.</Empty>}
              </Section>
              <Section title="Genres" note="derived from the artist's tracks">
                <GenreChips genres={a.genres} />
              </Section>
            </div>
          </>
        )}
      </Async>
    </Page>
  );
}
