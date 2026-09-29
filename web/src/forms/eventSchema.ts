import { z } from 'zod';
import type { Dogodek, DogodekVnos } from '../api/types';

// The rules of POST /events (CreateEventDto on the backend), written again for
// the browser. Same rules — not stricter, not looser. The server still checks
// everything: this copy is for the user (instant feedback), not for security.
//
// Form fields are strings (that is what <input> holds); the schema turns them
// into what the API expects.
export const eventSchema = z.object({
  title: z.string().min(3, 'Naslov mora imeti vsaj 3 znake.').max(120, 'Naslov ima lahko največ 120 znakov.'),
  venue: z.string().min(1, 'Vpiši prizorišče.'),
  startsAt: z
    .string()
    .min(1, 'Izberi datum in uro.')
    // Checked with the user's clock; the server checks again with its own.
    .refine((v) => Date.parse(v) > Date.now(), 'Dogodek mora biti v prihodnosti.')
    .transform((v) => new Date(v).toISOString()), // local "2026-12-01T19:00" -> ISO in UTC
  capacity: z.coerce
    .number('Vpiši celo število.')
    .int('Vpiši celo število.')
    .min(1, 'Najmanj 1 mesto.')
    .max(50000, 'Največ 50 000 mest.'),
  // Euros for people ("18" or "18,50"), cents for the API (1850).
  price: z
    .string()
    .regex(/^\d+([.,]\d{1,2})?$/, 'Vpiši ceno v evrih, npr. 18 ali 18,50.')
    .transform((v) => Math.round(Number(v.replace(',', '.')) * 100)),
});

export type EventFormInput = z.input<typeof eventSchema>;
export type EventFormOutput = z.output<typeof eventSchema>;

export function toRequestBody(values: EventFormOutput): DogodekVnos {
  const { price, ...rest } = values;
  return { ...rest, ticketPriceCents: price };
}

// Existing event -> the strings the form fields show.
export function toFormValues(event?: Dogodek): EventFormInput {
  if (!event) return { title: '', venue: '', startsAt: '', capacity: '', price: '' };
  const d = new Date(event.startsAt);
  const pad = (n: number) => String(n).padStart(2, '0');
  const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const euros = `${Math.trunc(event.ticketPriceCents / 100)},${pad(event.ticketPriceCents % 100)}`;
  return { title: event.title, venue: event.venue, startsAt: local, capacity: String(event.capacity), price: euros };
}
