import { createContext, useContext, useEffect, useRef, useState } from 'react';

// Playback: spotify.db has no audio, but every track has a real Spotify id.
// For real ids (22 chars) we load the official Spotify embed (iFrame API):
// 30 s preview, or the full track if the listener is logged in to Spotify.
// Mock ids (slugs) fall back to a simulated player (progress bar only).
const PlayerContext = createContext(null);
const isSpotifyId = (id) => typeof id === 'string' && /^[A-Za-z0-9]{22}$/.test(id);

let apiPromise = null;
function loadSpotifyApi() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    window.onSpotifyIframeApiReady = (IFrameAPI) => resolve(IFrameAPI);
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => resolve(null);
    document.body.appendChild(s);
  });
  return apiPromise;
}

export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0); // ms
  const [realLength, setRealLength] = useState(0);
  const [liked, setLiked] = useState(() => new Set());
  const ctrl = useRef(null);
  const pending = useRef(null);
  const nextRef = useRef(() => {});
  const current = index >= 0 ? queue[index] : null;
  const real = !!current && isSpotifyId(current.id);
  const length = real && realLength > 0 ? realLength : (current?.duration_ms ?? 180000);

  // create the embed controller once (small widget in the bottom-right corner)
  useEffect(() => {
    const host = document.createElement('div');
    host.className = 'spotify-embed-host';
    host.style.cssText = 'position:fixed;right:16px;bottom:104px;width:320px;height:80px;z-index:50;display:none;border-radius:12px;overflow:hidden';
    const inner = document.createElement('div');
    host.appendChild(inner);
    document.body.appendChild(host);
    let dead = false;
    loadSpotifyApi().then((API) => {
      if (!API || dead) return;
      API.createController(inner, { width: 320, height: 80 }, (c) => {
        ctrl.current = c;
        c.addListener('playback_update', (e) => {
          const d = e.data;
          setPosition(d.position);
          setRealLength(d.duration);
          setPlaying(!d.isPaused);
          if (d.duration > 0 && d.position >= d.duration - 300 && d.isPaused) nextRef.current();
        });
        if (pending.current) { c.loadUri(pending.current); c.play(); pending.current = null; }
      });
    });
    return () => { dead = true; host.remove(); };
  }, []);

  // show / hide the widget and load the current track
  useEffect(() => {
    const host = document.querySelector('.spotify-embed-host');
    if (host) host.style.display = real ? 'block' : 'none';
    if (!real) return;
    const uri = `spotify:track:${current.id}`;
    setPosition(0); setRealLength(0);
    if (ctrl.current) { ctrl.current.loadUri(uri); ctrl.current.play(); }
    else pending.current = uri;
  }, [current?.id, real]); // eslint-disable-line react-hooks/exhaustive-deps

  // simulated playback for mock ids: one tick a second
  useEffect(() => {
    if (real || !playing || !current) return;
    const timer = setInterval(() => setPosition((p) => p + 1000), 1000);
    return () => clearInterval(timer);
  }, [real, playing, current]);

  // simulated end of track
  useEffect(() => {
    if (real || !current || position < length) return;
    setPosition(0);
    if (index + 1 < queue.length) setIndex(index + 1);
    else setPlaying(false);
  }, [real, position, length, current, index, queue.length]);

  const next = () => {
    if (index + 1 < queue.length) { setIndex(index + 1); setPosition(0); }
  };
  nextRef.current = next;

  const value = {
    current,
    playing,
    position,
    length,
    real,
    // play(track) or play(track, list): the list becomes the queue
    play(track, list = [track]) {
      const i = list.findIndex((t) => t.id === track.id);
      setQueue(list);
      setIndex(i < 0 ? 0 : i);
      setPosition(0);
      setPlaying(true);
      // same track again: restart it
      if (isSpotifyId(track.id) && current?.id === track.id && ctrl.current) { ctrl.current.seek(0); ctrl.current.play(); }
    },
    toggle() {
      if (!current) return;
      if (real && ctrl.current) ctrl.current.togglePlay();
      else setPlaying((p) => !p);
    },
    next,
    prev() {
      if (position > 3000 || index === 0) {
        if (real && ctrl.current) ctrl.current.seek(0); else setPosition(0);
      } else if (index > 0) { setIndex(index - 1); setPosition(0); }
    },
    shuffle() {
      if (queue.length < 2) return;
      const rest = queue.filter((_, i) => i !== index).sort(() => Math.random() - 0.5);
      setQueue([current, ...rest]);
      setIndex(0);
    },
    seek(ms) {
      const v = Math.max(0, Math.min(ms, length));
      if (real && ctrl.current) ctrl.current.seek(v / 1000); else setPosition(v);
    },
    isLiked: (id) => liked.has(id),
    toggleLike(id) {
      setLiked((s) => {
        const n = new Set(s);
        n.has(id) ? n.delete(id) : n.add(id);
        return n;
      });
    },
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export const usePlayer = () => useContext(PlayerContext);
