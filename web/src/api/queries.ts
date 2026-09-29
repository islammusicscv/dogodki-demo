import { queryOptions } from '@tanstack/react-query';
import { apiGet } from './client';
import type { Dogodek, Vstopnica } from './types';

// Every query in one place. The key names the data in the cache:
//   ['events']        -> the list
//   ['events', 3]     -> event 3
//   ['tickets', 'me'] -> my tickets (depends on who is logged in)
// Keys are hierarchical: invalidating ['events'] also hits ['events', 3].

export const eventsQuery = () =>
  queryOptions({
    queryKey: ['events'],
    queryFn: ({ signal }) => apiGet<Dogodek[]>('/events', { signal }),
  });

export const eventQuery = (id: number) =>
  queryOptions({
    queryKey: ['events', id],
    queryFn: ({ signal }) => apiGet<Dogodek>(`/events/${id}`, { signal }),
  });

export const myTicketsQuery = (token: string | null) =>
  queryOptions({
    queryKey: ['tickets', 'me', token],
    queryFn: ({ signal }) => apiGet<Vstopnica[]>('/tickets/me', { token, signal }),
    enabled: token !== null,
  });
