// Every request the frontend makes goes through this file.
// The response shapes are described in API.md at the project root.
import { mockGet, mockPost } from './mock.js';

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

async function get(path) {
  if (USE_MOCK) return mockGet(path);
  const res = await fetch(BASE + path, { headers: { Accept: 'application/json' } });
  if (res.status === 404) {
    const err = new Error('Not found');
    err.status = 404;
    throw err;
  }
  if (!res.ok) throw new Error(`Server answered ${res.status} for ${path}`);
  return res.json();
}

async function send(method, path, body) {
  if (USE_MOCK) return mockPost(path, body);
  const res = await fetch(BASE + path, {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let message = `Server answered ${res.status}`;
    try { message = (await res.json()).message || message; } catch { /* no JSON body */ }
    throw Object.assign(new Error(message), { status: res.status });
  }
  return res.status === 204 ? null : res.json();
}

const q = (params) => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')).toString();
  return s ? `?${s}` : '';
};
const id = (v) => encodeURIComponent(v);

export const api = {
  stats: () => get('/api/stats'),
  popularGenres: (limit = 4) => get(`/api/genres/popular${q({ limit })}`),
  home: () => get('/api/home'),
  search: (text, type = 'all') => get(`/api/search${q({ q: text, type })}`),
  artist: (artistId) => get(`/api/artists/${id(artistId)}`),
  album: (albumId) => get(`/api/albums/${id(albumId)}`),
  genres: () => get('/api/genres'),
  genre: (genreId) => get(`/api/genres/${id(genreId)}`),
  track: (trackId) => get(`/api/tracks/${id(trackId)}`),
  insights: () => get('/api/insights'),
  addTrack: (track) => send('POST', '/api/tracks', track),
};

export const usingMock = USE_MOCK;
