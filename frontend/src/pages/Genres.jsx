import { api } from '../api/client.js';
import { useApi } from '../utils/useApi.js';
import { Async, GenreCard, Page } from '../components/ui.jsx';

export default function Genres() {
  const state = useApi(() => api.genres(), []);
  return (
    <Page color="#3a2a1a">
      <div className="content">
        <h1 className="h-artist" style={{ fontSize: 44 }}>Genres</h1>
        <Async state={state}>
          {(genres) => (
            <div className="card-row">
              {genres.map((g) => <GenreCard key={g.id} genre={g} />)}
            </div>
          )}
        </Async>
      </div>
    </Page>
  );
}
