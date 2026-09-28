import { Link } from 'react-router';
import type { Dogodek } from '../api/types';
import { formatDateTime, formatPrice } from '../format';

// The props interface: exactly what this component needs, nothing more.
// If the parent passes the wrong shape, TypeScript stops us before the browser does.
interface EventCardProps {
  event: Dogodek;
}

export function EventCard({ event }: EventCardProps) {
  const soldOut = event.availableSeats === 0;
  return (
    <Link to={`/events/${event.id}`} className="card">
      <h2>{event.title}</h2>
      <p className="muted">{event.venue}</p>
      <p>{formatDateTime(event.startsAt)}</p>
      <p className="row">
        <span>{event.ticketPriceCents === 0 ? 'Brezplačno' : formatPrice(event.ticketPriceCents)}</span>
        <span className={soldOut ? 'badge badge-red' : 'badge badge-green'}>
          {soldOut ? 'Razprodano' : `${event.availableSeats} prostih mest`}
        </span>
      </p>
    </Link>
  );
}
