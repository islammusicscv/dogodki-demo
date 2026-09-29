import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { eventsQuery } from '../api/queries';
import { useAuth } from '../auth/AuthContext';
import { Empty, ErrorMessage, Loading } from '../components/States';
import { formatDateTime } from '../format';

// Organizer: own events. Admin: all. (The server enforces the same rule on PATCH.)
export function ManageEventsPage() {
  const { user } = useAuth();
  const events = useQuery(eventsQuery());

  if (!user || user.role === 'visitor') {
    return <p>Dogodke urejajo organizatorji. <Link to="/login">Prijava</Link></p>;
  }
  if (events.isPending) return <Loading />;
  if (events.isError) return <ErrorMessage error={events.error} onRetry={() => events.refetch()} />;

  const mine = user.role === 'admin' ? events.data : events.data.filter((e) => e.organizerId === user.id);

  return (
    <>
      <div className="toolbar">
        <h1>Moji dogodki</h1>
        <Link to="/manage/new" className="btn btn-primary">
          Nov dogodek
        </Link>
      </div>
      {mine.length === 0 ? (
        <Empty>Nimaš še nobenega dogodka.</Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dogodek</th>
                <th>Začetek</th>
                <th>Prodano</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {mine.map((e) => (
                <tr key={e.id}>
                  <td>
                    <Link to={`/events/${e.id}`}>{e.title}</Link>
                  </td>
                  <td>{formatDateTime(e.startsAt)}</td>
                  <td>
                    {e.capacity - e.availableSeats} / {e.capacity}
                  </td>
                  <td>
                    <Link to={`/manage/${e.id}`} aria-label={`Uredi: ${e.title}`}>
                      Uredi
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
