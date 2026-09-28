import type { Dogodek } from './api/types';
import type { SortKey } from './components/SortControls';

// Returns a NEW array. `[...events]` copies first, because .sort() sorts in
// place: sorting the state array itself would change React's data behind its
// back, and React (same array reference) would not re-render.
// ES2023 alternative that never mutates: events.toSorted(compare).
export function sortEvents(events: Dogodek[], key: SortKey): Dogodek[] {
  const copy = [...events];
  switch (key) {
    case 'date':
      return copy.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    case 'price':
      return copy.sort((a, b) => a.ticketPriceCents - b.ticketPriceCents);
    case 'seats':
      return copy.sort((a, b) => b.availableSeats - a.availableSeats);
  }
}
