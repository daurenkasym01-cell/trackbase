// Test data so the frontend runs without a backend (VITE_USE_MOCK=true).
// The values are the ones shown in the Figma design, which come from spotify.db.
// Where the design shows no value, the field is null and the UI shows "—".
// The responses have exactly the shapes described in API.md.

const artists = {};
const A = (id, name, extra = {}) => (artists[id] = { id, name, ...extra });

A('sam-smith', 'Sam Smith');
A('kim-petras', 'Kim Petras');
A('bizarrap', 'Bizarrap');
A('quevedo', 'Quevedo');
A('david-guetta', 'David Guetta');
A('bebe-rexha', 'Bebe Rexha');
A('manuel-turizo', 'Manuel Turizo');
A('bad-bunny', 'Bad Bunny', {
  tracks: 129, albums_count: 12, genres_count: 7, avg_popularity: 39.6,
  genres: ['latino', 'reggaeton', 'reggae', 'latin', 'hip-hop', 'dance'],
});
A('chencho-corleone', 'Chencho Corleone');
A('bomba-estereo', 'Bomba Estéreo');
A('jhayco', 'Jhayco');
A('tony-dize', 'Tony Dize');
A('calvin-harris', 'Calvin Harris');
A('dua-lipa', 'Dua Lipa', { tracks: 51, genres: ['dance', 'dancehall', 'pop-film', 'pop'] });
A('dababy', 'DaBaby');
A('elton-john', 'Elton John');
A('pnau', 'PNAU');
A('sean-paul', 'Sean Paul');
A('ive', 'IVE');
A('blackpink', 'BLACKPINK');
A('jack-harlow', 'Jack Harlow');
A('twice', 'TWICE');
A('bts', 'BTS', { tracks: 155 });
A('frank-ocean', 'Frank Ocean', { tracks: 21, avg_popularity: 74.1 });
A('radiohead', 'Radiohead', { tracks: 11, avg_popularity: 73.5 });
A('the-neighbourhood', 'The Neighbourhood', { tracks: 27, avg_popularity: 73.5 });
A('system-of-a-down', 'System Of A Down', { tracks: 12, avg_popularity: 72.8 });
A('stray-kids', 'Stray Kids', { tracks: 23, avg_popularity: 72.6 });
A('yuvan-shankar-raja', 'Yuvan Shankar Raja', { tracks: 163 });
A('alka-yagnik', 'Alka Yagnik', { tracks: 64 });
A('jubin-nautiyal', 'Jubin Nautiyal', { tracks: 53 });
A('the-weeknd', 'The Weeknd');
A('tiesto', 'Tiësto');
A('katy-perry', 'Katy Perry');
A('skrillex', 'Skrillex');

const albums = {};
const AL = (id, name, artistId, extra = {}) => (albums[id] = { id, name, artist_id: artistId, ...extra });

AL('unholy', 'Unholy (feat. Kim Petras)', 'sam-smith');
AL('un-verano-sin-ti', 'Un Verano Sin Ti', 'bad-bunny', { tracks: 21, avg_popularity: 88.6, duration_ms: 4560000 });
AL('yonaguni', 'Yonaguni', 'bad-bunny', { tracks: 1, avg_popularity: 87.0 });
AL('dakiti', 'DÁKITI', 'bad-bunny', { tracks: 1, avg_popularity: 83.0 });
AL('diles', 'Diles', 'bad-bunny', { tracks: 1, avg_popularity: 83.0 });
AL('el-ultimo-tour', 'EL ÚLTIMO TOUR DEL MUNDO', 'bad-bunny', { tracks: 3, avg_popularity: 81.0 });
AL('one-kiss', 'One Kiss (with Dua Lipa)', 'calvin-harris');
AL('future-nostalgia', 'Future Nostalgia', 'dua-lipa');
AL('lockdown-sessions', 'The Lockdown Sessions', 'elton-john');
AL('mad-love', 'Mad Love The Prequel', 'sean-paul');
AL('after-like', 'After LIKE', 'ive');
AL('born-pink', 'BORN PINK', 'blackpink');
AL('first-class', 'First Class', 'jack-harlow');
AL('between-1-2', 'BETWEEN 1&2', 'twice');
AL('be', 'BE', 'bts');
AL('love-dive', 'LOVE DIVE', 'ive');

const sec = (m, s) => (m * 60 + s) * 1000;
const tracks = [];
const T = (id, name, artistIds, albumId, popularity, duration_ms, explicit = false, extra = {}) =>
  tracks.push({ id, name, artistIds, albumId, popularity, duration_ms, explicit, genres: [], ...extra });

T('unholy', 'Unholy (feat. Kim Petras)', ['sam-smith', 'kim-petras'], 'unholy', 100, sec(2, 37), false, {
  genres: ['dance', 'pop'], tempo: 131, musical_key: 2, mode: 1, loudness: -7.4, time_signature: 4,
  danceability: 0.71, energy: 0.47, speechiness: 0.09, acousticness: 0.01, instrumentalness: 0.0, liveness: 0.27, valence: 0.24,
});
T('quevedo', 'Quevedo: Bzrp Music Sessions, Vol. 52', ['bizarrap', 'quevedo'], null, 99, null);
T('im-good', "I'm Good (Blue)", ['david-guetta', 'bebe-rexha'], null, 98, null);
T('la-bachata', 'La Bachata', ['manuel-turizo'], null, 98, null);
T('me-porto-bonito', 'Me Porto Bonito', ['bad-bunny', 'chencho-corleone'], 'un-verano-sin-ti', 97, sec(2, 59), true);
T('titi-me-pregunto', 'Tití Me Preguntó', ['bad-bunny'], 'un-verano-sin-ti', 97, sec(4, 4));
T('efecto', 'Efecto', ['bad-bunny'], 'un-verano-sin-ti', 96, sec(3, 33));
T('ojitos-lindos', 'Ojitos Lindos', ['bad-bunny', 'bomba-estereo'], 'un-verano-sin-ti', 95, sec(4, 18));
T('moscow-mule', 'Moscow Mule', ['bad-bunny'], 'un-verano-sin-ti', 94, sec(4, 6), true);
T('neverita', 'Neverita', ['bad-bunny'], 'un-verano-sin-ti', 93, sec(2, 53));
T('tarot', 'Tarot', ['bad-bunny', 'jhayco'], 'un-verano-sin-ti', 91, sec(3, 58), true);
T('la-corriente', 'La Corriente', ['bad-bunny', 'tony-dize'], 'un-verano-sin-ti', 90, sec(3, 18), true);
T('one-kiss', 'One Kiss (with Dua Lipa)', ['calvin-harris', 'dua-lipa'], 'one-kiss', 89, sec(3, 35));
T('levitating-dababy', 'Levitating (feat. DaBaby)', ['dua-lipa', 'dababy'], 'future-nostalgia', 85, sec(3, 23));
T('levitating', 'Levitating', ['dua-lipa'], 'future-nostalgia', 84, sec(3, 24));
T('cold-heart', 'Cold Heart - PNAU Remix', ['elton-john', 'dua-lipa', 'pnau'], 'lockdown-sessions', 83, sec(3, 23));
T('no-lie', 'No Lie', ['sean-paul', 'dua-lipa'], 'mad-love', 83, sec(3, 41));
T('after-like', 'After LIKE', ['ive'], 'after-like', 88, sec(2, 57), false, { genres: ['k-pop'] });
T('shut-down', 'Shut Down', ['blackpink'], 'born-pink', 87, sec(2, 56), false, { genres: ['k-pop'] });
T('first-class', 'First Class', ['jack-harlow'], 'first-class', 86, sec(2, 54), true, { genres: ['k-pop'] });
T('talk-that-talk', 'Talk that Talk', ['twice'], 'between-1-2', 86, sec(2, 57), false, { genres: ['k-pop'] });
T('dynamite', 'Dynamite', ['bts'], 'be', 85, sec(3, 19), false, { genres: ['k-pop'] });
T('love-dive', 'LOVE DIVE', ['ive'], 'love-dive', 85, sec(2, 57), false, { genres: ['k-pop'] });

const genres = {};
const G = (id, extra = {}) => (genres[id] = { id, name: id, tracks: null, avg_popularity: null, ...extra });
G('pop-film', { tracks: 999, avg_popularity: 59.3 });
G('k-pop', {
  tracks: 998, avg_popularity: 57.0, hits: 225, hits_share: 22.5,
  audio: { danceability: 0.65, energy: 0.68, valence: 0.56 },
  artists: ['yuvan-shankar-raja', 'bts', 'alka-yagnik', 'jubin-nautiyal', 'jack-harlow'],
});
G('chill', { tracks: 999, avg_popularity: 53.7 });
G('sad', { tracks: 1000, avg_popularity: 52.4 });
G('grunge', { tracks: 999, avg_popularity: 49.6 });
G('indian', { avg_popularity: 49.5 });
G('anime', { avg_popularity: 48.8 });
G('emo', { avg_popularity: 48.1 });
['dance', 'pop', 'dancehall', 'latino', 'reggaeton', 'reggae', 'latin', 'hip-hop'].forEach((g) => G(g));

// ---------- Helpers that build API-shaped objects ----------
const ref = (o) => (o ? { id: o.id, name: o.name } : null);
const trackRow = (t) => ({
  id: t.id,
  name: t.name,
  artists: t.artistIds.map((a) => ref(artists[a])),
  album: ref(albums[t.albumId]),
  popularity: t.popularity,
  duration_ms: t.duration_ms,
  explicit: t.explicit,
});
const byPop = (a, b) => b.popularity - a.popularity;
const genreCard = (g) => ({ id: g.id, name: g.name, tracks: g.tracks, avg_popularity: g.avg_popularity });
const albumCard = (al) => ({
  id: al.id, name: al.name, artist: ref(artists[al.artist_id]),
  tracks: al.tracks ?? tracks.filter((t) => t.albumId === al.id).length,
  avg_popularity: al.avg_popularity ?? null,
});
const has = (text, needle) => text.toLowerCase().includes(needle);
const sortedGenres = () =>
  Object.values(genres).filter((g) => g.avg_popularity != null).sort((a, b) => b.avg_popularity - a.avg_popularity);

function notFound() {
  const err = new Error('Not found');
  err.status = 404;
  throw err;
}

// ---------- Endpoints ----------
const routes = [
  ['/api/stats', () => ({ tracks: 89740, artists: 29858, albums: 57657, genres: 114 })],

  ['/api/genres/popular', (_, sp) => sortedGenres().slice(0, Number(sp.get('limit') || 4)).map(genreCard)],

  ['/api/home', () => ({
    top_tracks: [...tracks].sort(byPop).slice(0, 6).map(trackRow),
    top_genres: sortedGenres().slice(0, 5).map(genreCard),
    top_artists: Object.values(artists)
      .filter((a) => a.avg_popularity != null)
      .sort((a, b) => b.avg_popularity - a.avg_popularity)
      .map((a) => ({ id: a.id, name: a.name, avg_popularity: a.avg_popularity, tracks: a.tracks })),
  })],

  ['/api/search', (_, sp) => {
    const text = (sp.get('q') || '').trim().toLowerCase();
    if (!text) return { top: null, tracks: [], artists: [], albums: [], genres: [] };
    const foundArtists = Object.values(artists).filter((a) => has(a.name, text));
    const foundTracks = tracks
      .filter((t) => has(t.name, text) || t.artistIds.some((a) => has(artists[a].name, text)))
      .sort(byPop);
    const foundAlbums = Object.values(albums).filter((al) => has(al.name, text) || has(artists[al.artist_id].name, text));
    const genreIds = new Set(Object.keys(genres).filter((g) => has(g, text)));
    foundArtists.forEach((a) => (a.genres || []).forEach((g) => genreIds.add(g)));
    let top = null;
    if (foundArtists.length) {
      const a = foundArtists[0];
      top = { kind: 'artist', id: a.id, name: a.name, tracks: a.tracks ?? null };
    } else if (foundTracks.length) {
      const t = foundTracks[0];
      top = { kind: 'track', id: t.id, name: t.name, artists: t.artistIds.map((x) => ref(artists[x])) };
    }
    return {
      top,
      tracks: foundTracks.map(trackRow),
      artists: foundArtists.map((a) => ({ id: a.id, name: a.name, tracks: a.tracks ?? null })),
      albums: foundAlbums.map(albumCard),
      genres: [...genreIds].map((g) => genreCard(genres[g])),
    };
  }],

  ['/api/artists/:id', ([aid]) => {
    const a = artists[aid] || notFound();
    const own = tracks.filter((t) => t.artistIds.includes(aid)).sort(byPop);
    const ownAlbums = Object.values(albums).filter((al) => al.artist_id === aid);
    return {
      id: a.id, name: a.name,
      tracks: a.tracks ?? own.length,
      albums_count: a.albums_count ?? ownAlbums.length,
      genres_count: a.genres_count ?? (a.genres || []).length,
      avg_popularity: a.avg_popularity ?? null,
      top_tracks: own.slice(0, 10).map(trackRow),
      albums: ownAlbums.map(albumCard),
      genres: (a.genres || []).map((g) => ref(genres[g])),
    };
  }],

  ['/api/albums/:id', ([alid]) => {
    const al = albums[alid] || notFound();
    const list = tracks.filter((t) => t.albumId === alid).sort(byPop);
    const known = list.every((t) => t.duration_ms != null);
    return {
      id: al.id, name: al.name, artist: ref(artists[al.artist_id]),
      tracks_count: al.tracks ?? list.length,
      duration_ms: al.duration_ms ?? (known ? list.reduce((s, t) => s + t.duration_ms, 0) : null),
      tracks: list.map(trackRow),
    };
  }],

  ['/api/genres', () => Object.values(genres)
    .sort((a, b) => (b.avg_popularity ?? -1) - (a.avg_popularity ?? -1))
    .map(genreCard)],

  ['/api/genres/:id', ([gid]) => {
    const g = genres[gid] || notFound();
    return {
      ...genreCard(g),
      hits: g.hits ?? null,
      hits_share: g.hits_share ?? null,
      audio: g.audio ?? null,
      top_tracks: tracks.filter((t) => t.genres.includes(gid)).sort(byPop).slice(0, 10).map(trackRow),
      artists: (g.artists || []).map((a) => ({ id: a, name: artists[a].name, tracks: artists[a].tracks ?? null })),
    };
  }],

  ['/api/tracks/:id', ([tid]) => {
    const t = tracks.find((x) => x.id === tid) || notFound();
    const f = (k) => (t[k] === undefined ? null : t[k]);
    return {
      ...trackRow(t),
      genres: t.genres.map((g) => ref(genres[g])),
      tempo: f('tempo'), musical_key: f('musical_key'), mode: f('mode'),
      loudness: f('loudness'), time_signature: f('time_signature'),
      danceability: f('danceability'), energy: f('energy'), speechiness: f('speechiness'),
      acousticness: f('acousticness'), instrumentalness: f('instrumentalness'),
      liveness: f('liveness'), valence: f('valence'),
    };
  }],

  ['/api/insights', () => ({
    q1: sortedGenres().slice(0, 8).map((g) => ({ genre_id: g.id, genre: g.name, avg_popularity: g.avg_popularity })),
    q2: [
      { group: 'Low', range: '0–39', danceability: 0.551, energy: 0.641, tracks: 53556 },
      { group: 'Medium', range: '40–69', danceability: 0.575, energy: 0.621, tracks: 33056 },
      { group: 'High', range: '70–100', danceability: 0.622, energy: 0.664, tracks: 3128 },
    ],
    q3: [
      ['david-guetta', 19], ['the-weeknd', 18], ['tiesto', 18], ['katy-perry', 16], ['skrillex', 16], ['dua-lipa', 15],
    ].map(([id, n]) => ({ artist_id: id, name: artists[id].name, genres: n })),
    q4: { collab: { avg_popularity: 34.2, tracks: 22586 }, solo: { avg_popularity: 32.9, tracks: 67154 } },
  })],
];

export async function mockGet(path) {
  await new Promise((r) => setTimeout(r, 150)); // feels like a network call
  const url = new URL(path, 'http://mock');
  const parts = url.pathname.split('/').filter(Boolean);
  for (const [pattern, handler] of routes) {
    const pp = pattern.split('/').filter(Boolean);
    if (pp.length !== parts.length) continue;
    const params = [];
    const ok = pp.every((p, i) => {
      if (p.startsWith(':')) return params.push(decodeURIComponent(parts[i])), true;
      return p === parts[i];
    });
    if (ok) return structuredClone(handler(params, url.searchParams));
  }
  notFound();
}

// Mock of POST /api/tracks and DELETE /api/tracks/:id (keeps the new track in memory until reload).
export async function mockPost(path, body) {
  await new Promise((r) => setTimeout(r, 200));
  const slug = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
  const genreKey = Object.keys(genres).find((k) => genres[k].name === body.genre);
  if (!genreKey) throw Object.assign(new Error(`Unknown genre: ${body.genre}`), { status: 400 });
  const artistIds = body.artists.map((name) => {
    const found = Object.values(artists).find((a) => a.name === name);
    if (found) return found.id;
    const id = slug(name);
    artists[id] = { id, name, tracks: 1, avg_popularity: null, genres: [] };
    return id;
  });
  let album = Object.values(albums).find((a) => a.name === body.album && a.artist_id === artistIds[0]);
  if (!album) {
    album = { id: slug(body.album), name: body.album, artist_id: artistIds[0] };
    albums[album.id] = album;
  }
  const id = `TB_${Math.random().toString(36).slice(2, 21).padEnd(19, 'x')}`;
  tracks.push({ id, name: body.name, artistIds, albumId: album.id, popularity: body.popularity,
    duration_ms: body.duration_ms ?? null, explicit: !!body.explicit, genres: [genreKey] });
  return {
    id, name: body.name,
    artists: artistIds.map((a) => ({ id: a, name: artists[a].name })),
    album: { id: album.id, name: album.name },
    genre: { id: genreKey, name: genres[genreKey].name },
    popularity: body.popularity, duration_ms: body.duration_ms ?? null, explicit: !!body.explicit,
  };
}
