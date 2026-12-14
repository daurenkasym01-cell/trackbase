import { Link } from 'react-router-dom';
import { Cover } from './Cover.jsx';
import { ClockIcon, PlayIcon } from './Icons.jsx';
import { Bar } from './ui.jsx';
import { usePlayer } from '../player/PlayerContext.jsx';
import { duration, DASH } from '../utils/format.js';

export function ArtistLinks({ artists, explicit }) {
  return (
    <span className="artists">
      {explicit && <span className="explicit" title="Explicit" aria-label="Explicit">E</span>}
      <span className="ellipsis">
        {artists.map((a, i) => (
          <span key={a.id}>
            {i > 0 && ', '}
            <Link to={`/artist/${encodeURIComponent(a.id)}`}>{a.name}</Link>
          </span>
        ))}
      </span>
    </span>
  );
}

// One table for album, artist, genre and search pages.
// showAlbum: the ALBUM column (not on the album page itself).
export function TrackTable({ tracks, showAlbum = true, showHeader = true, footer }) {
  const player = usePlayer();
  if (!tracks.length) return <p className="muted">No tracks.</p>;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="track-table">
        {showHeader && (
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Title</th>
              {showAlbum && <th scope="col" className="hide-md">Album</th>}
              <th scope="col" className="pop-cell">Popularity</th>
              <th scope="col" aria-label="Duration"><ClockIcon size={16} /></th>
            </tr>
          </thead>
        )}
        <tbody>
          {tracks.map((t, i) => {
            const playing = player.current?.id === t.id;
            return (
              <tr key={t.id} className={`row${playing ? ' playing' : ''}`} onDoubleClick={() => player.play(t, tracks)}>
                <td className="num-cell">
                  <span className="num">{i + 1}</span>
                  <button className="row-play" onClick={() => player.play(t, tracks)} aria-label={`Play ${t.name}`}>
                    <PlayIcon size={18} />
                  </button>
                </td>
                <td>
                  <div className="title-cell">
                    <Cover seed={`album:${t.album?.id ?? t.id}`} size={44} radius={4} />
                    <div className="txt">
                      <Link className="t-track ellipsis" to={`/track/${encodeURIComponent(t.id)}`}>{t.name}</Link>
                      <ArtistLinks artists={t.artists} explicit={t.explicit} />
                    </div>
                  </div>
                </td>
                {showAlbum && (
                  <td className="album-cell hide-md">
                    {t.album ? (
                      <Link className="ellipsis" style={{ display: 'block' }} to={`/album/${encodeURIComponent(t.album.id)}`}>{t.album.name}</Link>
                    ) : DASH}
                  </td>
                )}
                <td className="pop-cell">
                  <div className="pop"><Bar value={t.popularity} max={100} /><span>{t.popularity}</span></div>
                </td>
                <td className="dur">{duration(t.duration_ms)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {footer && <div className="table-foot">{footer}</div>}
    </div>
  );
}
