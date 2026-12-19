import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import Artist from './pages/Artist.jsx';
import Album from './pages/Album.jsx';
import Genre from './pages/Genre.jsx';
import Genres from './pages/Genres.jsx';
import Track from './pages/Track.jsx';
import Insights from './pages/Insights.jsx';
import AddTrack from './pages/AddTrack.jsx';

function NotFound() {
  return (
    <div className="state">
      <h2>Page not found</h2>
      <Link className="chip" to="/">Go home</Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/artist/:id" element={<Artist />} />
        <Route path="/album/:id" element={<Album />} />
        <Route path="/genres" element={<Genres />} />
        <Route path="/genre/:id" element={<Genre />} />
        <Route path="/track/:id" element={<Track />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/add" element={<AddTrack />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
