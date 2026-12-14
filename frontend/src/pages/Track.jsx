import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { usePlayer } from '../player/PlayerContext.jsx';
import { Cover, coverColor } from '../components/Cover.jsx';
import { HeartIcon, MoreIcon } from '../components/Icons.jsx';
import { ArtistCard, Async, FeatureBars, GenreChips, Page, PageHeader, PlayButton, Section, StatTile } from '../components/ui.jsx';
import { DASH, duration, keyName, timeSignature } from '../utils/format.js';

export default function Track() {
  const { id } = useParams();
  const state = useApi(() => api.track(id), [id]);
  const player = usePlayer();

  return (
    <Page color={coverColor(`album:${state.data?.album?.id ?? id}`)}>
      <Async state={state}>
        {(t) => (
          <>
            <PageHeader
              kind="Track"
              size="album"
              title={t.name}
              art={<Cover seed={`album:${t.album?.id ?? t.id}`} size={240} label={`Cover of ${t.name}`} />}
              meta={
                <>
                  {t.artists.map((a, i) => (
                    <span key={a.id}>{i > 0 && ', '}<Link to={`/artist/${encodeURIComponent(a.id)}`}><b>{a.name}</b></Link></span>
                  ))}
                  {t.album && <> · <Link to={`/album/${encodeURIComponent(t.album.id)}`}>{t.album.name}</Link></>}
                  {' · '}popularity <b>{t.popularity}</b>
                  {t.explicit && <> · <span className="explicit" style={{ display: 'inline-grid', verticalAlign: 'middle' }}>E</span></>}
                </>
              }
            >
              {t.genres.length > 0 && <GenreChips genres={t.genres} />}
            </PageHeader>

            <div className="actions">
              <PlayButton label={`Play ${t.name}`} onClick={() => player.play(t)} />
              <button className={`icon-btn heart${player.isLiked(t.id) ? ' on' : ''}`} onClick={() => player.toggleLike(t.id)}
                aria-label="Like" aria-pressed={player.isLiked(t.id)}>
                <HeartIcon size={28} filled={player.isLiked(t.id)} />
              </button>
              <button className="icon-btn" aria-label="More"><MoreIcon /></button>
            </div>

            <div className="content">
              <div className="tiles">
                <StatTile value={t.tempo == null ? DASH : `${Math.round(t.tempo)} BPM`} label="Tempo" />
                <StatTile value={keyName(t.musical_key, t.mode)} label="Key" />
                <StatTile value={t.loudness == null ? DASH : `${t.loudness.toFixed(1)} dB`} label="Loudness" />
                <StatTile value={timeSignature(t.time_signature)} label="Time signature" />
                <StatTile value={duration(t.duration_ms)} label="Duration" />
              </div>

              <Section title="Audio features" note="scale 0 to 1">
                <FeatureBars items={[
                  ['Danceability', t.danceability],
                  ['Energy', t.energy],
                  ['Speechiness', t.speechiness],
                  ['Acousticness', t.acousticness],
                  ['Instrumentalness', t.instrumentalness],
                  ['Liveness', t.liveness],
                  ['Valence', t.valence],
                ]} />
              </Section>

              <Section title="Artists" note="from track_artist, in credit order">
                <div className="card-row">
                  {t.artists.map((a) => <ArtistCard key={a.id} artist={a} sub={<span>Artist</span>} />)}
                </div>
              </Section>
            </div>
          </>
        )}
      </Async>
    </Page>
  );
}
