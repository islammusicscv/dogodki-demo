import { Link, Route, Routes } from 'react-router';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';

export function App() {
  return (
    <div className="app">
      <header>
        <Link to="/" className="logo">
          Dogodki
        </Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
        </Routes>
      </main>
    </div>
  );
}
