import { useEffect, useState } from 'react';
import { apiGet } from '../api/client';
import type { Dogodek } from '../api/types';
import { EventCard } from '../components/EventCard';

export function EventsPage() {
  // useState<Dogodek[] | null>: the generic says WHAT this state holds.
  // null = not loaded yet; an array (even empty) = loaded.
  const [events, setEvents] = useState<Dogodek[] | null>(null);

  useEffect(() => {
    // The type on apiGet flows into `data`, so `.map` below is fully checked.
    // (How useEffect really works — dependencies, cleanup — is the topic of fe sklop 2.)
    apiGet<Dogodek[]>('/events').then(setEvents);
  }, []);

  if (events === null) return <p role="status">Nalagam …</p>;

  return (
    <>
      <h1>Dogodki</h1>
      <div className="grid">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </>
  );
}
