package kz.trackbase;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * The two write endpoints of the bonus application:
 * POST /api/tracks adds a track (and, if needed, its artists and album) to spotify.db,
 * DELETE /api/tracks/{id} removes a track that was added through the application.
 * Every change runs in one transaction with foreign keys switched on: all rows are saved, or none.
 */
@RestController
public class TrackWriteController {

    /** Ids of tracks added by the application start with this prefix (22 characters, like Spotify ids). */
    static final String ID_PREFIX = "TB_";
    private static final String ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final JdbcTemplate jdbc;
    private final boolean writeEnabled;

    public TrackWriteController(JdbcTemplate jdbc, @Value("${app.write.enabled:true}") boolean writeEnabled) {
        this.jdbc = jdbc;
        this.writeEnabled = writeEnabled;
    }

    /** JSON body of POST /api/tracks. Only the first five fields are required. */
    public record NewTrack(String name, List<String> artists, String album, String genre, Integer popularity,
                           Integer duration_ms, Boolean explicit) {
    }

    // ------------------------------------------------------------------ helpers

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static String clean(String s, String field, int max) {
        String t = s == null ? "" : s.trim().replaceAll("\\s+", " ");
        if (t.isEmpty()) {
            throw bad(field + " is required");
        }
        if (t.length() > max) {
            throw bad(field + " is too long (max " + max + " characters)");
        }
        return t;
    }

    private static Map<String, Object> ref(Object id, Object name) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("name", name);
        return m;
    }

    private static Long queryId(Connection con, String sql, Object... args) throws SQLException {
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            for (int i = 0; i < args.length; i++) {
                ps.setObject(i + 1, args[i]);
            }
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getLong(1) : null;
            }
        }
    }

    private static void update(Connection con, String sql, Object... args) throws SQLException {
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            for (int i = 0; i < args.length; i++) {
                ps.setObject(i + 1, args[i]);
            }
            ps.executeUpdate();
        }
    }

    private static long lastId(Connection con) throws SQLException {
        Long id = queryId(con, "SELECT last_insert_rowid()");
        return id == null ? 0 : id;
    }

    private static String newTrackId(Connection con) throws SQLException {
        while (true) {
            StringBuilder sb = new StringBuilder(ID_PREFIX);
            while (sb.length() < 22) {
                sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
            }
            if (queryId(con, "SELECT COUNT(*) FROM track WHERE track_id = ?", sb.toString()) == 0) {
                return sb.toString();
            }
        }
    }

    private void checkEnabled() {
        if (!writeEnabled) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Writing is switched off on this server");
        }
    }

    // ---------------------------------------------------------------- endpoints

    @PostMapping("/api/tracks")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> addTrack(@RequestBody NewTrack in) {
        checkEnabled();
        if (in == null) {
            throw bad("Request body is required");
        }
        final String name = clean(in.name(), "Track name", 200);
        final String album = clean(in.album(), "Album", 200);
        final String genreName = clean(in.genre(), "Genre", 100);
        if (in.artists() == null || in.artists().isEmpty()) {
            throw bad("At least one artist is required");
        }
        Set<String> artistSet = new LinkedHashSet<>();
        for (String a : in.artists()) {
            if (a != null && !a.trim().isEmpty()) {
                artistSet.add(clean(a, "Artist", 120));
            }
        }
        if (artistSet.isEmpty()) {
            throw bad("At least one artist is required");
        }
        if (artistSet.size() > 10) {
            throw bad("At most 10 artists per track");
        }
        if (in.popularity() == null || in.popularity() < 0 || in.popularity() > 100) {
            throw bad("Popularity must be a whole number from 0 to 100");
        }
        if (in.duration_ms() != null && (in.duration_ms() < 1000 || in.duration_ms() > 3_600_000)) {
            throw bad("Length must be between 1 second and 60 minutes");
        }
        final List<String> artists = new ArrayList<>(artistSet);
        final int popularity = in.popularity();
        final Integer durationMs = in.duration_ms();
        final String explicit = Boolean.TRUE.equals(in.explicit()) ? "True" : "False";

        return jdbc.execute((ConnectionCallback<Map<String, Object>>) con -> {
            try (Statement st = con.createStatement()) {
                st.execute("PRAGMA foreign_keys = ON");
            }
            con.setAutoCommit(false);
            try {
                Long genreId = queryId(con, "SELECT genre_id FROM genre WHERE name = ?", genreName);
                if (genreId == null) {
                    throw bad("Unknown genre: " + genreName);
                }

                // find or create each artist (artist.name is UNIQUE)
                List<Long> artistIds = new ArrayList<>();
                for (String a : artists) {
                    Long id = queryId(con, "SELECT artist_id FROM artist WHERE name = ?", a);
                    if (id == null) {
                        update(con, "INSERT INTO artist(name) VALUES (?)", a);
                        id = lastId(con);
                    }
                    artistIds.add(id);
                }

                // find or create the album: an album is (name, main artist), the main artist is the first artist
                Long albumId = queryId(con, "SELECT album_id FROM album WHERE name = ? AND main_artist_id = ?",
                        album, artistIds.get(0));
                if (albumId == null) {
                    update(con, "INSERT INTO album(name, main_artist_id) VALUES (?, ?)", album, artistIds.get(0));
                    albumId = lastId(con);
                }

                String trackId = newTrackId(con);
                update(con, "INSERT INTO track(track_id, name, album_id, popularity, duration_ms, explicit) "
                        + "VALUES (?, ?, ?, ?, ?, ?)", trackId, name, albumId, popularity, durationMs, explicit);
                for (int i = 0; i < artistIds.size(); i++) {
                    update(con, "INSERT INTO track_artist(track_id, artist_id, artist_order) VALUES (?, ?, ?)",
                            trackId, artistIds.get(i), i + 1);
                }
                update(con, "INSERT INTO track_genre(track_id, genre_id) VALUES (?, ?)", trackId, genreId);
                con.commit();

                List<Map<String, Object>> artistRefs = new ArrayList<>();
                for (int i = 0; i < artists.size(); i++) {
                    artistRefs.add(ref(artistIds.get(i), artists.get(i)));
                }
                Map<String, Object> out = new LinkedHashMap<>();
                out.put("id", trackId);
                out.put("name", name);
                out.put("artists", artistRefs);
                out.put("album", ref(albumId, album));
                out.put("genre", ref(genreId, genreName));
                out.put("popularity", popularity);
                out.put("duration_ms", durationMs);
                out.put("explicit", "True".equals(explicit));
                return out;
            } catch (RuntimeException | SQLException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        });
    }

    @DeleteMapping("/api/tracks/{trackId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTrack(@PathVariable String trackId) {
        checkEnabled();
        if (!trackId.startsWith(ID_PREFIX)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only tracks added through the application can be deleted");
        }
        jdbc.execute((ConnectionCallback<Void>) con -> {
            try (Statement st = con.createStatement()) {
                st.execute("PRAGMA foreign_keys = ON");
            }
            con.setAutoCommit(false);
            try {
                Long albumId = queryId(con, "SELECT album_id FROM track WHERE track_id = ?", trackId);
                if (albumId == null) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Track not found");
                }
                List<Long> artistIds = new ArrayList<>();
                try (PreparedStatement ps = con.prepareStatement(
                        "SELECT artist_id FROM track_artist WHERE track_id = ?")) {
                    ps.setString(1, trackId);
                    try (ResultSet rs = ps.executeQuery()) {
                        while (rs.next()) {
                            artistIds.add(rs.getLong(1));
                        }
                    }
                }
                update(con, "DELETE FROM track_artist WHERE track_id = ?", trackId);
                update(con, "DELETE FROM track_genre WHERE track_id = ?", trackId);
                update(con, "DELETE FROM track WHERE track_id = ?", trackId);

                // remove the album and the artists that only existed because of this track
                update(con, "DELETE FROM album WHERE album_id = ? AND NOT EXISTS "
                        + "(SELECT 1 FROM track WHERE album_id = ?)", albumId, albumId);
                for (Long a : artistIds) {
                    update(con, "DELETE FROM artist WHERE artist_id = ? "
                            + "AND NOT EXISTS (SELECT 1 FROM track_artist WHERE artist_id = ?) "
                            + "AND NOT EXISTS (SELECT 1 FROM album WHERE main_artist_id = ?)", a, a, a);
                }
                con.commit();
                return null;
            } catch (RuntimeException | SQLException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        });
    }
}
