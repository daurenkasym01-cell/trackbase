import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { Avatar } from '../components/Cover.jsx';
import { Async, Bar, Page, fixed, int } from '../components/ui.jsx';

export default function Insights() {
  const state = useApi(() => api.insights(), []);

  return (
    <Page color="#6b2a14">
      <div className="content">
        <div>
          <h1 className="h-artist" style={{ fontSize: 44 }}>Insights</h1>
          <p className="muted" style={{ fontSize: 16, margin: '8px 0 0' }}>
            Answers to the four research questions from the project, live from the database.
          </p>
        </div>

        <Async state={state}>
          {(d) => {
            const maxPop = 100;
            return (
              <div className="panel-grid">
                <div className="panel">
                  <h3>Q1. Which genres are the most popular?</h3>
                  <p className="sub">Average popularity, genres with 500+ tracks</p>
                  {d.q1.map((g) => (
                    <div className="hbar-row" key={g.genre_id}>
                      <Link to={`/genre/${encodeURIComponent(g.genre_id)}`}>{g.genre}</Link>
                      <Bar value={g.avg_popularity} max={maxPop * 0.75} kind="chart" />
                      <span style={{ textAlign: 'right' }}>{fixed(g.avg_popularity)}</span>
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <h3>Q3. Which artists work in the most genres?</h3>
                  <p className="sub">Distinct genres per artist</p>
                  {d.q3.map((a) => (
                    <div className="list-row" key={a.artist_id}>
                      <Avatar seed={`artist:${a.artist_id}`} size={40} />
                      <Link className="name" to={`/artist/${encodeURIComponent(a.artist_id)}`}>{a.name}</Link>
                      <span className="muted">{a.genres} genres</span>
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <h3>Q2. Do danceability and energy relate to popularity?</h3>
                  <p className="sub">Average audio features by popularity group</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                    {d.q2.map((g) => (
                      <div className="box" key={g.group}>
                        <div className="muted" style={{ marginBottom: 6 }}>{g.group} ({g.range})</div>
                        <div style={{ fontWeight: 700 }}>Danceability {fixed(g.danceability, 3)}</div>
                        <div style={{ fontWeight: 700 }}>Energy {fixed(g.energy, 3)}</div>
                        <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>{int(g.tracks)} tracks</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel">
                  <h3>Q4. Are collaborations more popular than solo tracks?</h3>
                  <p className="sub">Average popularity</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="box">
                      <div className="muted">Collaboration</div>
                      <div className="big" style={{ color: 'var(--accent)' }}>{fixed(d.q4.collab.avg_popularity)}</div>
                      <div className="muted" style={{ fontSize: 13 }}>{int(d.q4.collab.tracks)} tracks</div>
                    </div>
                    <div className="box">
                      <div className="muted">Solo</div>
                      <div className="big">{fixed(d.q4.solo.avg_popularity)}</div>
                      <div className="muted" style={{ fontSize: 13 }}>{int(d.q4.solo.tracks)} tracks</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          }}
        </Async>
      </div>
    </Page>
  );
}
