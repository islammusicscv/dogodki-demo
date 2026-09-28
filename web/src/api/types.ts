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
}

// A ticket as returned right after a purchase (with the entry code).
export interface Vstopnica {
  id: number;
  eventId: number;
  userId: number;
  quantity: number;
  totalCents: number;
  createdAt: string;
  code?: string; // only in the purchase response
}

// The one shape of every error response from the API.
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string[];
  path: string;
  timestamp: string;
}
