package kz.trackbase;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * The 10 GET endpoints of the frontend's API.md, on top of spotify.db (schema v2).
 * The read endpoints are here; the write endpoints (add and delete a track) are in TrackWriteController. Answers are plain maps so the JSON field names match the contract exactly.
 */
@RestController
public class ApiController {

    private final JdbcTemplate jdbc;

    public ApiController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ---------------------------------------------------------------- helpers

    private List<Map<String, Object>> rows(String sql, Object... args) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Map<String, Object> r : jdbc.queryForList(sql, args)) {
            out.add(new LinkedHashMap<>(r));
        }
        return out;
    }

    /** The first row or null. */
    private Map<String, Object> one(String sql, Object... args) {
        List<Map<String, Object>> r = rows(sql, args);
        return r.isEmpty() ? null : r.get(0);
    }

    private long count(String sql, Object... args) {
        Long n = jdbc.queryForObject(sql, Long.class, args);
        return n == null ? 0 : n;
    }

    private static ResponseStatusException notFound(String what) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, what + " not found");
    }

    private static Map<String, Object> ref(Object id, Object name) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("name", name);
        return m;
    }

    private static int clamp(int v, int lo, int hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    /** LIKE pattern with the user's wildcards escaped (used with ESCAPE '\'). */
    private static String like(String text) {
        return "%" + text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
    }

    private static final String GENRE_STATS_SELECT =
            "SELECT g.genre_id AS id, g.name AS name, COUNT(*) AS tracks, ROUND(AVG(t.popularity), 1) AS avg_popularity "
                    + "FROM genre g JOIN track_genre tg ON tg.genre_id = g.genre_id "
                    + "JOIN track t ON t.track_id = tg.track_id ";

    private List<Map<String, Object>> genreStats(String where, String having, String limit, Object... args) {
        return rows(GENRE_STATS_SELECT + where + " GROUP BY g.genre_id " + having
                + " ORDER BY AVG(t.popularity) DESC, g.name " + limit, args);
    }

    /**
     * TrackRow list: one query for the tracks and one for all their artists (in credit order).
     * whereSql / args select the tracks; limit &lt; 0 means no limit.
     */
    private List<Map<String, Object>> trackRows(String whereSql, List<Object> args, int limit, int offset) {
        String sql = "SELECT t.track_id AS id, t.name AS name, t.popularity AS popularity, t.duration_ms AS duration_ms, "
                + "t.explicit AS explicit, al.album_id AS album_id, al.name AS album_name "
                + "FROM track t LEFT JOIN album al ON al.album_id = t.album_id "
                + "WHERE " + whereSql + " ORDER BY t.popularity DESC, t.name";
        List<Object> a = new ArrayList<>(args);
        if (limit >= 0) {
            sql += " LIMIT ? OFFSET ?";
            a.add(limit);
            a.add(offset);
        }
        List<Map<String, Object>> ts = rows(sql, a.toArray());
        if (ts.isEmpty()) {
            return new ArrayList<>();
        }

        // artists of all these tracks, in credit order
        Map<Object, List<Map<String, Object>>> artists = new HashMap<>();
        for (int i = 0; i < ts.size(); i += 500) {
            List<Map<String, Object>> chunk = ts.subList(i, Math.min(i + 500, ts.size()));
            StringBuilder marks = new StringBuilder();
            Object[] ids = new Object[chunk.size()];
            for (int k = 0; k < chunk.size(); k++) {
                marks.append(k == 0 ? "?" : ",?");
                ids[k] = chunk.get(k).get("id");
            }
            for (Map<String, Object> r : rows(
                    "SELECT ta.track_id AS track_id, a.artist_id AS artist_id, a.name AS name "
                            + "FROM track_artist ta JOIN artist a ON a.artist_id = ta.artist_id "
                            + "WHERE ta.track_id IN (" + marks + ") ORDER BY ta.track_id, ta.artist_order", ids)) {
                artists.computeIfAbsent(r.get("track_id"), k -> new ArrayList<>())
                        .add(ref(r.get("artist_id"), r.get("name")));
            }
        }

        List<Map<String, Object>> out = new ArrayList<>();
        for (Map<String, Object> t : ts) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", t.get("id"));
            m.put("name", t.get("name"));
            m.put("artists", artists.getOrDefault(t.get("id"), new ArrayList<>()));
            m.put("album", t.get("album_id") == null ? null : ref(t.get("album_id"), t.get("album_name")));
            m.put("popularity", t.get("popularity"));
            m.put("duration_ms", t.get("duration_ms"));
            m.put("explicit", "True".equals(t.get("explicit")));
            out.add(m);
        }
        return out;
    }

    // -------------------------------------------------------------- endpoints

    @GetMapping("/api/stats")
    public Map<String, Object> stats() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("tracks", count("SELECT COUNT(*) FROM track"));
        m.put("artists", count("SELECT COUNT(*) FROM artist"));
        m.put("albums", count("SELECT COUNT(*) FROM album"));
        m.put("genres", count("SELECT COUNT(*) FROM genre"));
        return m;
    }

    @GetMapping("/api/genres/popular")
    public List<Map<String, Object>> popularGenres(@RequestParam(defaultValue = "4") int limit) {
        return genreStats("", "HAVING COUNT(*) >= 500", "LIMIT ?", clamp(limit, 1, 50));
    }

    @GetMapping("/api/home")
    public Map<String, Object> home() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("top_tracks", trackRows("1=1", List.of(), 6, 0));
        m.put("top_genres", genreStats("", "HAVING COUNT(*) >= 500", "LIMIT 5"));
        m.put("top_artists", rows(
                "SELECT a.artist_id AS id, a.name AS name, ROUND(AVG(t.popularity), 1) AS avg_popularity, COUNT(*) AS tracks "
                        + "FROM artist a JOIN track_artist ta ON ta.artist_id = a.artist_id "
                        + "JOIN track t ON t.track_id = ta.track_id "
                        + "GROUP BY a.artist_id HAVING COUNT(*) >= 10 ORDER BY AVG(t.popularity) DESC, a.name LIMIT 5"));
        return m;
    }

    @GetMapping("/api/search")
    public Map<String, Object> search(@RequestParam(name = "q", defaultValue = "") String q,
                                      @RequestParam(name = "type", defaultValue = "all") String type,
                                      @RequestParam(name = "limit", defaultValue = "20") int limit) {
        String text = q.trim();
        Map<String, Object> out = new LinkedHashMap<>();
        if (text.isEmpty()) {
            out.put("top", null);
            out.put("tracks", new ArrayList<>());
            out.put("artists", new ArrayList<>());
            out.put("albums", new ArrayList<>());
            out.put("genres", new ArrayList<>());
            return out;
        }
        int lim = clamp(limit, 1, 100);
        String p = like(text);

        List<Map<String, Object>> artists = rows(
                "SELECT a.artist_id AS id, a.name AS name, COUNT(ta.track_id) AS tracks FROM artist a "
                        + "LEFT JOIN track_artist ta ON ta.artist_id = a.artist_id "
                        + "WHERE a.name LIKE ? ESCAPE '\\' GROUP BY a.artist_id ORDER BY tracks DESC, a.name LIMIT ?",
                p, lim);

        List<Map<String, Object>> tracks = trackRows(
                "(t.name LIKE ? ESCAPE '\\' OR EXISTS (SELECT 1 FROM track_artist ta JOIN artist a ON a.artist_id = ta.artist_id "
                        + "WHERE ta.track_id = t.track_id AND a.name LIKE ? ESCAPE '\\'))",
                List.of(p, p), lim, 0);

        List<Map<String, Object>> albums = new ArrayList<>();
        for (Map<String, Object> r : rows(
                "SELECT al.album_id AS id, al.name AS name, ar.artist_id AS artist_id, ar.name AS artist_name, "
                        + "(SELECT COUNT(*) FROM track t WHERE t.album_id = al.album_id) AS tracks "
                        + "FROM album al JOIN artist ar ON ar.artist_id = al.main_artist_id "
                        + "WHERE al.name LIKE ? ESCAPE '\\' OR ar.name LIKE ? ESCAPE '\\' "
                        + "ORDER BY tracks DESC, al.name LIMIT ?",
                p, p, lim)) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.get("id"));
            m.put("name", r.get("name"));
            m.put("artist", ref(r.get("artist_id"), r.get("artist_name")));
            m.put("tracks", r.get("tracks"));
            albums.add(m);
        }

        List<Map<String, Object>> genres = genreStats("WHERE g.name LIKE ? ESCAPE '\\'", "", "LIMIT ?", p, lim);

        Map<String, Object> top = null;
        if (!artists.isEmpty()) {
            top = new LinkedHashMap<>();
            top.put("kind", "artist");
            top.putAll(artists.get(0));
        } else if (!tracks.isEmpty()) {
            top = new LinkedHashMap<>();
            top.put("kind", "track");
            top.put("id", tracks.get(0).get("id"));
            top.put("name", tracks.get(0).get("name"));
            top.put("artists", tracks.get(0).get("artists"));
        }

        out.put("top", top);
        out.put("tracks", tracks);
        out.put("artists", artists);
        out.put("albums", albums);
        out.put("genres", genres);
        return out;
    }

    @GetMapping("/api/artists/{artistId}")
    public Map<String, Object> artist(@PathVariable int artistId,
                                      @RequestParam(name = "limit", defaultValue = "10") int limit) {
        Map<String, Object> a = one(
                "SELECT a.artist_id AS id, a.name AS name, COUNT(t.track_id) AS tracks, "
                        + "ROUND(AVG(t.popularity), 1) AS avg_popularity "
                        + "FROM artist a LEFT JOIN track_artist ta ON ta.artist_id = a.artist_id "
                        + "LEFT JOIN track t ON t.track_id = ta.track_id WHERE a.artist_id = ? GROUP BY a.artist_id",
                artistId);
        if (a == null) {
            throw notFound("Artist");
        }
        List<Map<String, Object>> genres = rows(
                "SELECT g.genre_id AS id, g.name AS name FROM genre g JOIN track_genre tg ON tg.genre_id = g.genre_id "
                        + "JOIN track_artist ta ON ta.track_id = tg.track_id WHERE ta.artist_id = ? "
                        + "GROUP BY g.genre_id ORDER BY COUNT(*) DESC, g.name",
                artistId);

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.get("id"));
        m.put("name", a.get("name"));
        m.put("tracks", a.get("tracks"));
        m.put("albums_count", count("SELECT COUNT(*) FROM album WHERE main_artist_id = ?", artistId));
        m.put("genres_count", genres.size());
        m.put("avg_popularity", a.get("avg_popularity"));
        m.put("top_tracks", trackRows("t.track_id IN (SELECT track_id FROM track_artist WHERE artist_id = ?)",
                List.of(artistId), clamp(limit, 1, 100), 0));
        m.put("albums", rows(
                "SELECT al.album_id AS id, al.name AS name, COUNT(t.track_id) AS tracks, "
                        + "ROUND(AVG(t.popularity), 1) AS avg_popularity "
                        + "FROM album al JOIN track t ON t.album_id = al.album_id WHERE al.main_artist_id = ? "
                        + "GROUP BY al.album_id ORDER BY AVG(t.popularity) DESC, al.name",
                artistId));
        m.put("genres", genres);
        return m;
    }

    @GetMapping("/api/albums/{albumId}")
    public Map<String, Object> album(@PathVariable int albumId,
                                     @RequestParam(name = "limit", defaultValue = "200") int limit,
                                     @RequestParam(name = "offset", defaultValue = "0") int offset) {
        Map<String, Object> al = one(
                "SELECT al.album_id AS id, al.name AS name, ar.artist_id AS artist_id, ar.name AS artist_name, "
                        + "COUNT(t.track_id) AS tracks_count, COALESCE(SUM(t.duration_ms), 0) AS duration_ms "
                        + "FROM album al JOIN artist ar ON ar.artist_id = al.main_artist_id "
                        + "LEFT JOIN track t ON t.album_id = al.album_id WHERE al.album_id = ? GROUP BY al.album_id",
                albumId);
        if (al == null) {
            throw notFound("Album");
        }
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", al.get("id"));
        m.put("name", al.get("name"));
        m.put("artist", ref(al.get("artist_id"), al.get("artist_name")));
        m.put("tracks_count", al.get("tracks_count"));
        m.put("duration_ms", al.get("duration_ms"));
        m.put("tracks", trackRows("t.album_id = ?", List.of(albumId), clamp(limit, 1, 500), Math.max(0, offset)));
        return m;
    }

    @GetMapping("/api/genres")
    public List<Map<String, Object>> allGenres() {
        return genreStats("", "", "");
    }

    @GetMapping("/api/genres/{genreId}")
    public Map<String, Object> genre(@PathVariable int genreId) {
        Map<String, Object> g = one(
                "SELECT g.genre_id AS id, g.name AS name, COUNT(t.track_id) AS tracks, "
                        + "ROUND(AVG(t.popularity), 1) AS avg_popularity, "
                        + "COALESCE(SUM(t.popularity >= 70), 0) AS hits, "
                        + "ROUND(100.0 * COALESCE(SUM(t.popularity >= 70), 0) / NULLIF(COUNT(t.track_id), 0), 1) AS hits_share, "
                        + "ROUND(AVG(t.danceability), 2) AS danceability, ROUND(AVG(t.energy), 2) AS energy, "
                        + "ROUND(AVG(t.valence), 2) AS valence "
                        + "FROM genre g LEFT JOIN track_genre tg ON tg.genre_id = g.genre_id "
                        + "LEFT JOIN track t ON t.track_id = tg.track_id WHERE g.genre_id = ? GROUP BY g.genre_id",
                genreId);
        if (g == null) {
            throw notFound("Genre");
        }
        Map<String, Object> audio = new LinkedHashMap<>();
        audio.put("danceability", g.get("danceability"));
        audio.put("energy", g.get("energy"));
        audio.put("valence", g.get("valence"));

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", g.get("id"));
        m.put("name", g.get("name"));
        m.put("tracks", g.get("tracks"));
        m.put("avg_popularity", g.get("avg_popularity"));
        m.put("hits", g.get("hits"));
        m.put("hits_share", g.get("hits_share"));
        m.put("audio", audio);
        m.put("top_tracks", trackRows("t.track_id IN (SELECT track_id FROM track_genre WHERE genre_id = ?)",
                List.of(genreId), 10, 0));
        m.put("artists", rows(
                "SELECT a.artist_id AS id, a.name AS name, COUNT(*) AS tracks FROM artist a "
                        + "JOIN track_artist ta ON ta.artist_id = a.artist_id "
                        + "JOIN track_genre tg ON tg.track_id = ta.track_id "
                        + "WHERE tg.genre_id = ? GROUP BY a.artist_id ORDER BY COUNT(*) DESC, a.name LIMIT 5",
                genreId));
        return m;
    }

    @GetMapping("/api/tracks/{trackId}")
    public Map<String, Object> track(@PathVariable String trackId) {
        List<Map<String, Object>> base = trackRows("t.track_id = ?", List.of(trackId), -1, 0);
        if (base.isEmpty()) {
            throw notFound("Track");
        }
        Map<String, Object> t = base.get(0);
        t.put("genres", rows(
                "SELECT g.genre_id AS id, g.name AS name FROM genre g JOIN track_genre tg ON tg.genre_id = g.genre_id "
                        + "WHERE tg.track_id = ? ORDER BY g.name",
                trackId));
        Map<String, Object> f = one(
                "SELECT tempo, musical_key, mode, loudness, time_signature, danceability, energy, speechiness, "
                        + "acousticness, instrumentalness, liveness, valence FROM track WHERE track_id = ?",
                trackId);
        if (f != null) {
            t.putAll(f);
        }
        return t;
    }

    @GetMapping("/api/insights")
    public Map<String, Object> insights() {
        List<Map<String, Object>> q2 = new ArrayList<>();
        Object[][] groups = {{"Low", "0–39", 0, 39}, {"Medium", "40–69", 40, 69}, {"High", "70–100", 70, 100}};
        for (Object[] gr : groups) {
            Map<String, Object> r = one(
                    "SELECT ROUND(AVG(danceability), 3) AS danceability, ROUND(AVG(energy), 3) AS energy, COUNT(*) AS tracks "
                            + "FROM track WHERE popularity BETWEEN ? AND ?",
                    gr[2], gr[3]);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("group", gr[0]);
            m.put("range", gr[1]);
            m.put("danceability", r.get("danceability"));
            m.put("energy", r.get("energy"));
            m.put("tracks", r.get("tracks"));
            q2.add(m);
        }

        Map<String, Object> q4 = new LinkedHashMap<>();
        for (Map<String, Object> r : rows(
                "SELECT CASE WHEN n > 1 THEN 'collab' ELSE 'solo' END AS kind, ROUND(AVG(p), 1) AS avg_popularity, "
                        + "COUNT(*) AS tracks FROM (SELECT t.track_id, t.popularity AS p, COUNT(*) AS n FROM track t "
                        + "JOIN track_artist ta ON ta.track_id = t.track_id GROUP BY t.track_id) GROUP BY kind")) {
            Map<String, Object> v = new LinkedHashMap<>();
            v.put("avg_popularity", r.get("avg_popularity"));
            v.put("tracks", r.get("tracks"));
            q4.put((String) r.get("kind"), v);
        }

        List<Map<String, Object>> q1 = new ArrayList<>();
        for (Map<String, Object> r : genreStats("", "HAVING COUNT(*) >= 500", "LIMIT 8")) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("genre_id", r.get("id"));
            m.put("genre", r.get("name"));
            m.put("avg_popularity", r.get("avg_popularity"));
            q1.add(m);
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("q1", q1);
        out.put("q2", q2);
        out.put("q3", rows(
                "SELECT a.artist_id AS artist_id, a.name AS name, COUNT(DISTINCT tg.genre_id) AS genres FROM artist a "
                        + "JOIN track_artist ta ON ta.artist_id = a.artist_id "
                        + "JOIN track_genre tg ON tg.track_id = ta.track_id "
                        + "GROUP BY a.artist_id ORDER BY genres DESC, a.name LIMIT 6"));
        out.put("q4", q4);
        return out;
    }
}
