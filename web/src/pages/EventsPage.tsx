import { useEffect, useState } from 'react';
import { apiGet } from '../api/client';
import type { Dogodek } from '../api/types';
import { EventCard } from '../components/EventCard';
import { SortControls, type SortKey } from '../components/SortControls';
import { sortEvents } from '../sortEvents';

export function EventsPage() {
  const [events, setEvents] = useState<Dogodek[] | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('date');

  // Runs once after the first render: [] = "depends on nothing that changes".
  useEffect(() => {
    apiGet<Dogodek[]>('/events').then(setEvents);
  }, []);

  if (events === null) return <p role="status">Nalagam …</p>;

  // Derived, not stored: the sorted list is computed from state on every
  // render. No second useState, nothing to keep in sync.
  const sorted = sortEvents(events, sortKey);

  return (
    <>
      <div className="toolbar">
        <h1>Dogodki</h1>
        <SortControls value={sortKey} onChange={setSortKey} />
      </div>
      <div className="grid">
        {sorted.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </>
  );
}
