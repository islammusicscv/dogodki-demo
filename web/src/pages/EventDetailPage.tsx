import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { apiGet } from '../api/client';
import type { Dogodek } from '../api/types';
import { formatDateTime, formatPrice } from '../format';

export function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<Dogodek | null>(null);

  useEffect(() => {
    apiGet<Dogodek>(`/events/${id}`).then(setEvent);
  }, [id]);

  if (event === null) return <p role="status">Nalagam …</p>;

  return (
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
    </article>
  );
}
