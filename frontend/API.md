# Trackbase API — the contract between frontend and backend

The frontend calls only these addresses (all `GET`, answers in JSON).
`src/api/mock.js` returns exactly these shapes, so the backend can compare against it.

Answer `404` when an id does not exist. Allow CORS for the frontend's address.
A field the database has no value for may be `null`: the frontend shows "—".

## Shared shapes

```jsonc
// Ref: a link to an artist / album / genre
{ "id": "…", "name": "…" }

// TrackRow: one row of a track table
{
  "id": "…",                           // track.track_id (Spotify id)
  "name": "Unholy (feat. Kim Petras)",
  "artists": [Ref, …],                   // ORDER BY track_artist.artist_order
  "album": Ref | null,
  "popularity": 100,
  "duration_ms": 157000,
  "explicit": false                      // boolean, not the text "True"/"False"
}
```

## Endpoints

| Address | Answer |
|---|---|
| `/api/stats` | `{ tracks, artists, albums, genres }` row counts |
| `/api/genres/popular?limit=4` | `[ { id, name, tracks, avg_popularity } ]` top genres by average popularity |
| `/api/home` | `{ top_tracks: TrackRow[6], top_genres: Genre[5], top_artists: [ { id, name, avg_popularity, tracks } ][5] }` — artists with 10+ tracks |
| `/api/search?q=dua&type=all` | `{ top, tracks: TrackRow[], artists: [ {id,name,tracks} ], albums: [ {id,name,artist:Ref,tracks} ], genres: [ {id,name,tracks,avg_popularity} ] }`; `top` is `{ kind: "artist", id, name, tracks }` or `{ kind: "track", id, name, artists }` or `null`; `type` is `all/tracks/artists/albums/genres` (the backend may ignore it and always return everything) |
| `/api/artists/:id` | `{ id, name, tracks, albums_count, genres_count, avg_popularity, top_tracks: TrackRow[10], albums: [ {id,name,tracks,avg_popularity} ], genres: Ref[] }` — albums where the artist is the main artist; genres from the artist's tracks |
| `/api/albums/:id` | `{ id, name, artist: Ref, tracks_count, duration_ms, tracks: TrackRow[] }` |
| `/api/genres` | `[ { id, name, tracks, avg_popularity } ]` all 114 genres |
| `/api/genres/:id` | `{ id, name, tracks, avg_popularity, hits, hits_share, audio: { danceability, energy, valence }, top_tracks: TrackRow[10], artists: [ {id,name,tracks} ][5] }` — hits = popularity ≥ 70, hits_share in % |
| `/api/tracks/:id` | TrackRow plus `genres: Ref[]`, `tempo, musical_key, mode, loudness, time_signature, danceability, energy, speechiness, acousticness, instrumentalness, liveness, valence` |
| `/api/insights` | `{ q1: [ {genre_id, genre, avg_popularity} ], q2: [ {group, range, danceability, energy, tracks} ], q3: [ {artist_id, name, genres} ], q4: { collab: {avg_popularity, tracks}, solo: {avg_popularity, tracks} } }` |

## SQL hints for the backend

Column names follow schema.sql; adjust them if yours differ.

```sql
-- TrackRow artists, in credit order
SELECT a.artist_id AS id, a.name
FROM track_artist ta JOIN artist a ON a.artist_id = ta.artist_id
WHERE ta.track_id = ? ORDER BY ta.artist_order;

-- /api/artists/:id  albums where the artist is the main artist
SELECT al.album_id AS id, al.name, COUNT(t.track_id) AS tracks, ROUND(AVG(t.popularity), 1) AS avg_popularity
FROM album al JOIN track t ON t.album_id = al.album_id
WHERE al.main_artist_id = ?
GROUP BY al.album_id ORDER BY avg_popularity DESC;

-- /api/genres/:id  stats and hits
SELECT COUNT(*) AS tracks, ROUND(AVG(t.popularity), 1) AS avg_popularity,
       SUM(t.popularity >= 70) AS hits,
       ROUND(100.0 * SUM(t.popularity >= 70) / COUNT(*), 1) AS hits_share,
       ROUND(AVG(t.danceability), 2) AS danceability, ROUND(AVG(t.energy), 2) AS energy, ROUND(AVG(t.valence), 2) AS valence
FROM track_genre tg JOIN track t ON t.track_id = tg.track_id
WHERE tg.genre_id = ?;

-- /api/search  (LIKE is enough for a course project)
SELECT track_id FROM track WHERE name LIKE '%' || ? || '%' ORDER BY popularity DESC LIMIT 20;
```

Paginate anything that can be long (`LIMIT`/`OFFSET`): the track table has 89,740 rows.
