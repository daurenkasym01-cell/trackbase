import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { Page } from '../components/ui.jsx';
import { duration, int } from '../utils/format.js';

const EMPTY = { name: '', artists: '', album: '', genre: '', popularity: '50', minutes: '3', seconds: '0', explicit: false };

// The one page that writes to the database: POST /api/tracks inserts the track
// (and its artists / album if they are new) into spotify.db in a single transaction.
export default function AddTrack() {
  const genres = useApi(() => api.genres(), []);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(null); // { track, before, after }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError(null);
    const artists = form.artists.split(',').map((a) => a.trim()).filter(Boolean);
    const seconds = Number(form.minutes) * 60 + Number(form.seconds);
    if (!form.name.trim()) return setError('Enter the track name.');
    if (artists.length === 0) return setError('Enter at least one artist.');
    if (!form.album.trim()) return setError('Enter the album name.');
    if (!form.genre) return setError('Choose a genre.');
    if (!Number.isInteger(Number(form.popularity)) || form.popularity === '' || form.popularity < 0 || form.popularity > 100)
      return setError('Popularity must be a whole number from 0 to 100.');
    if (!(seconds >= 1 && seconds <= 3600)) return setError('Length must be between 1 second and 60 minutes.');

    setBusy(true);
    try {
      const before = await api.stats();
      const track = await api.addTrack({
        name: form.name, artists, album: form.album, genre: form.genre,
        popularity: Number(form.popularity), duration_ms: seconds * 1000, explicit: form.explicit,
      });
      const after = await api.stats();
      setDone({ track, before: before.tracks, after: after.tracks });
      setForm(EMPTY);
    } catch (err) {
      setError(err.message || 'Could not save the track.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page color="#1a3a2a">
      <div className="content">
        <h1 className="h-artist" style={{ fontSize: 44 }}>Add track</h1>
        <p className="muted" style={{ margin: 0, maxWidth: 560 }}>
          The track is written to the <b>spotify.db</b> database: new rows go into <code>track</code>,
          <code> track_artist</code>, <code>track_genre</code> and, if they do not exist yet, <code>artist</code> and <code>album</code>.
        </p>

        {done && (
          <div className="add-ok" role="status">
            <span>Saved to the database: <b>{done.track.name}</b> by {done.track.artists.map((a) => a.name).join(', ')}</span>
            <span>Tracks in the database: {int(done.before)} → <b>{int(done.after)}</b></span>
            <span>Track id <code>{done.track.id}</code> · {duration(done.track.duration_ms)}</span>
            <Link to={`/track/${encodeURIComponent(done.track.id)}`}>Open the track page</Link>
          </div>
        )}

        <form className="add-form" onSubmit={submit} noValidate>
          <label>Track name
            <input value={form.name} onChange={set('name')} maxLength={200} placeholder="Midnight Drive" />
          </label>
          <label>Artists <small>separate with commas, the first one is the main artist</small>
            <input value={form.artists} onChange={set('artists')} maxLength={400} placeholder="Nova Lane, Ed Sheeran" />
          </label>
          <label>Album
            <input value={form.album} onChange={set('album')} maxLength={200} placeholder="Night Tapes" />
          </label>
          <label>Genre
            <select value={form.genre} onChange={set('genre')}>
              <option value="">Choose a genre</option>
              {(genres.data || []).map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
            </select>
          </label>
          <div className="row">
            <label>Popularity <small>0 to 100</small>
              <input type="number" min="0" max="100" step="1" value={form.popularity} onChange={set('popularity')} />
            </label>
            <label>Length
              <span className="row">
                <input type="number" min="0" max="60" value={form.minutes} onChange={set('minutes')} aria-label="Minutes" />
                <input type="number" min="0" max="59" value={form.seconds} onChange={set('seconds')} aria-label="Seconds" />
              </span>
            </label>
          </div>
          <label className="check">
            <input type="checkbox" checked={form.explicit} onChange={set('explicit')} /> Explicit lyrics
          </label>
          {error && <p className="add-error" role="alert">{error}</p>}
          <button className="chip" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save to database'}</button>
        </form>
      </div>
    </Page>
  );
}
