import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { eventsQuery, myTicketsQuery } from '../api/queries';
import { useAuth } from '../auth/AuthContext';
import { Empty, ErrorMessage, Loading } from '../components/States';
import { formatDateTime, formatPrice } from '../format';

export function MyTicketsPage() {
  const { token } = useAuth();
  const tickets = useQuery(myTicketsQuery(token));
  // Titles come from the events list — already in the cache if you came from there.
  const events = useQuery(eventsQuery());

  if (token === null) {
    return (
      <p>
        <Link to="/login">Prijavi se</Link>, da vidiš svoje vstopnice.
      </p>
    );
  }
  if (tickets.isPending) return <Loading />;
  if (tickets.isError) return <ErrorMessage error={tickets.error} onRetry={() => tickets.refetch()} />;

  const titleOf = (eventId: number) =>
    events.data?.find((e) => e.id === eventId)?.title ?? `Dogodek ${eventId}`;

  return (
    <>
      <h1>Moje vstopnice</h1>
      {tickets.data.length === 0 ? (
        <Empty>
          Nimaš še nobene vstopnice. <Link to="/">Poglej dogodke</Link>
        </Empty>
      ) : (
        // The table may be wider than a phone: it scrolls inside its box, the page does not.
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dogodek</th>
                <th>Kupljeno</th>
                <th>Količina</th>
                <th>Znesek</th>
                <th>Koda</th>
              </tr>
            </thead>
            <tbody>
              {tickets.data.map((t) => (
                <tr key={t.id}>
                  <td>
                    <Link to={`/events/${t.eventId}`}>{titleOf(t.eventId)}</Link>
                  </td>
                  <td>{formatDateTime(t.createdAt)}</td>
                  <td>{t.quantity}</td>
                  <td>{formatPrice(t.totalCents)}</td>
                  <td>
                    <code>{t.code}</code>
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
