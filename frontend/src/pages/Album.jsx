import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { usePlayer } from '../player/PlayerContext.jsx';
import { Cover, coverColor } from '../components/Cover.jsx';
import { TrackTable } from '../components/TrackTable.jsx';
import { HeartIcon, MoreIcon } from '../components/Icons.jsx';
import { Async, Page, PageHeader, PlayButton, plural } from '../components/ui.jsx';
import { longDuration } from '../utils/format.js';

export default function Album() {
  const { id } = useParams();
  const state = useApi(() => api.album(id), [id]);
  const player = usePlayer();

  return (
    <Page color={coverColor(`album:${id}`)}>
      <Async state={state}>
        {(al) => {
          const length = longDuration(al.duration_ms);
          return (
            <>
              <PageHeader
                kind="Album"
                size="album"
                title={al.name}
                art={<Cover seed={`album:${al.id}`} size={260} label={`Cover of ${al.name}`} />}
                meta={
                  <>
                    {al.artist && <Link to={`/artist/${encodeURIComponent(al.artist.id)}`}><b>{al.artist.name}</b></Link>}
                    {' · '}{plural(al.tracks_count, 'track')}
                    {length && ` · ${length}`}
                  </>
                }
              />
              <div className="actions">
                <PlayButton label={`Play ${al.name}`} onClick={() => al.tracks[0] && player.play(al.tracks[0], al.tracks)} />
                <button className="icon-btn" aria-label="Save album"><HeartIcon size={28} /></button>
                <button className="icon-btn" aria-label="More"><MoreIcon /></button>
              </div>
              <div className="content">
                <TrackTable
                  tracks={al.tracks}
                  showAlbum={false}
                  footer={al.tracks.length < al.tracks_count ? `Showing ${al.tracks.length} of ${al.tracks_count} tracks` : null}
                />
              </div>
            </>
          );
        }}
      </Async>
    </Page>
  );
}
