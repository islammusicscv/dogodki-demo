import { useSearchParams } from 'react-router';
import { useState } from 'react';
import type { Dogodek } from '../api/types';
import { EventCard } from '../components/EventCard';
import { SortControls, type SortKey } from '../components/SortControls';
import { Empty, ErrorMessage, Loading } from '../components/States';
import { useApi } from '../hooks/useApi';
import { sortEvents } from '../sortEvents';

export function EventsPage() {
  // The search text lives in the URL (?q=jazz): reload and shared links keep it.
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [sortKey, setSortKey] = useState<SortKey>('date');

  // A new path on every keystroke; useApi cancels the previous request,
  // so a slow old answer can never replace a newer one.
  const path = q ? `/events?q=${encodeURIComponent(q)}` : '/events';
  const state = useApi<Dogodek[]>(path);

  return (
    <>
      <div className="toolbar">
        <h1>Dogodki</h1>
        <SortControls value={sortKey} onChange={setSortKey} />
      </div>
      <input
        type="search"
        className="search"
        placeholder="Išči po naslovu ali prizorišču"
        aria-label="Išči dogodke"
        value={q}
        onChange={(e) => setSearchParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
      />

      {/* Exactly one of four things is on screen. */}
      {state.status === 'loading' && <Loading />}
      {state.status === 'error' && <ErrorMessage error={state.error} />}
      {state.status === 'success' &&
        (state.data.length === 0 ? (
          <Empty>{q ? `Ni dogodkov za »${q}«.` : 'Ni dogodkov.'}</Empty>
        ) : (
          <div className="grid">
            {/* key = the record's id: stable when the list is sorted or filtered. */}
            {sortEvents(state.data, sortKey).map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ))}
    </>
  );
}
