// The shape of the data the Dogodki API (be-s6) returns.
// One interface per record — this is the contract between backend and frontend.
// Amounts are integers in cents; dates are ISO 8601 strings.

export interface Dogodek {
  id: number;
  title: string;
  venue: string;
  startsAt: string;
  capacity: number;
  ticketPriceCents: number;
  availableSeats: number;
  organizerId: number;
}

// What POST /events accepts (PATCH: the same fields, all optional).
export interface DogodekVnos {
  title: string;
  venue: string;
  startsAt: string;
  capacity: number;
  ticketPriceCents: number;
}

// A ticket. `code` is the entry code: in the purchase response and in /tickets/me.
export interface Vstopnica {
  id: number;
  eventId: number;
  userId: number;
  quantity: number;
  totalCents: number;
  createdAt: string;
  code?: string;
}

export type Vloga = 'visitor' | 'organizer' | 'admin';

// GET /auth/me
export interface Uporabnik {
  id: number;
  email: string;
  role: Vloga;
}

// The one shape of every error response from the API.
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string[];
  path: string;
  timestamp: string;
}
