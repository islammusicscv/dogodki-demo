import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { apiGet } from '../api/client';
import type { Dogodek } from '../api/types';
import { formatDateTime, formatPrice } from '../format';

const REFRESH_MS = 10_000;

export function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<Dogodek | null>(null);
  const [others, setOthers] = useState<Dogodek[]>([]);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

  // Effect 1 — depends on `id`.
  // Clicking "Drugi dogodki" changes the URL but keeps THIS component mounted,
  // so only a changed dependency makes the effect run again. With [] the page
  // would keep showing the first event.
  // It also refreshes free seats every 10 s. The returned function is the
  // cleanup: React calls it before the next run (id changed) and on unmount.
  useEffect(() => {
    function load() {
      apiGet<Dogodek>(`/events/${id}`).then((data) => {
        setEvent(data);
        setRefreshedAt(new Date());
      });
    }
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [id]);

  // Effect 2 — independent data, loaded once.
  useEffect(() => {
    apiGet<Dogodek[]>('/events').then(setOthers);
  }, []);

  // Effect 3 — keep the browser tab title in sync with what is shown.
  useEffect(() => {
    if (event === null) return;
    document.title = `${event.title} · Dogodki`;
    return () => {
      document.title = 'Dogodki';
    };
  }, [event]);

  if (event === null) return <p role="status">Nalagam …</p>;

  return (
    <div className="detail">
      <article>
        <h1>{event.title}</h1>
        <p className="muted">{event.venue}</p>
        <dl>
          <dt>Kdaj</dt>
          <dd>{formatDateTime(event.startsAt)}</dd>
          <dt>Cena</dt>
          <dd>{event.ticketPriceCents === 0 ? 'Brezplačno' : formatPrice(event.ticketPriceCents)}</dd>
          <dt>Prosta mesta</dt>
          <dd>
            {event.availableSeats} od {event.capacity}
          </dd>
        </dl>
        {refreshedAt && (
          <p className="muted small">Osveženo ob {refreshedAt.toLocaleTimeString('sl-SI')}</p>
        )}
      </article>
      <aside>
        <h2>Drugi dogodki</h2>
        <ul className="links">
          {others
            .filter((other) => other.id !== event.id)
            .map((other) => (
              <li key={other.id}>
                <Link to={`/events/${other.id}`}>{other.title}</Link>
              </li>
            ))}
        </ul>
      </aside>
    </div>
  );
}
