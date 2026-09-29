import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../api/client';
import { eventQuery, eventsQuery } from '../api/queries';
import { BuyTicket } from '../components/BuyTicket';
import { ErrorMessage, Loading } from '../components/States';
import { formatDateTime, formatPrice } from '../format';

const REFRESH_MS = 10_000;

export function EventDetailPage() {
  // The id comes from the URL (/events/:id) — never "the first one in the list".
  const { id } = useParams();
  const eventId = Number(id);

  // React Query replaces the hand-written effect from fe-s2: it loads, caches,
  // refreshes every 10 s while the page is open and stops when it closes.
  const event = useQuery({ ...eventQuery(eventId), refetchInterval: REFRESH_MS });
  // Same key as on other pages: loaded once, then served from the cache.
  const others = useQuery(eventsQuery());

  useEffect(() => {
    if (!event.data) return;
    document.title = `${event.data.title} · Dogodki`;
    return () => {
      document.title = 'Dogodki';
    };
  }, [event.data]);

  if (event.isPending) return <Loading />;
  if (event.isError) {
    if (event.error instanceof ApiError && event.error.status === 404) {
      return (
        <>
          <h1>Dogodka ni</h1>
          <p>
            Dogodek {id} ne obstaja. <Link to="/">Nazaj na seznam</Link>
          </p>
        </>
      );
    }
    return <ErrorMessage error={event.error} onRetry={() => event.refetch()} />;
  }

  const e = event.data;
  return (
    <div className="detail">
      <article>
        <h1>{e.title}</h1>
        <p className="muted">{e.venue}</p>
        <dl>
          <dt>Kdaj</dt>
          <dd>{formatDateTime(e.startsAt)}</dd>
          <dt>Cena</dt>
          <dd>{e.ticketPriceCents === 0 ? 'Brezplačno' : formatPrice(e.ticketPriceCents)}</dd>
          <dt>Prosta mesta</dt>
          <dd>
            {e.availableSeats} od {e.capacity}
          </dd>
        </dl>
        <p className="muted small">
          Osveženo ob {new Date(event.dataUpdatedAt).toLocaleTimeString('sl-SI')}
          {event.isFetching && ' · osvežujem …'}
        </p>
        <BuyTicket event={e} />
      </article>
      <aside>
        <h2>Drugi dogodki</h2>
        {others.isPending && <Loading />}
        {others.isError && <ErrorMessage error={others.error} />}
        {others.data && (
          <ul className="links">
            {others.data
              .filter((other) => other.id !== e.id)
              .map((other) => (
                <li key={other.id}>
                  <Link to={`/events/${other.id}`}>{other.title}</Link>
                </li>
              ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
