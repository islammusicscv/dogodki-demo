import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { MyTicketsPage } from './pages/MyTicketsPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ManageEventsPage } from './pages/ManageEventsPage';
import { EventFormPage } from './pages/EventFormPage';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/tickets" element={<MyTicketsPage />} />
        <Route path="/manage" element={<ManageEventsPage />} />
        <Route path="/manage/new" element={<EventFormPage />} />
        <Route path="/manage/:id" element={<EventFormPage />} />
        <Route path="/login" element={<LoginPage />} />
        {/* Anything else: a page, not a blank screen. */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
