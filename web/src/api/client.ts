// A small typed wrapper around fetch. Every call says which type it returns,
// so the rest of the app never touches `any`.

const API_URL: string = import.meta.env.VITE_API_URL;

// A response with a status outside 2xx. `body` is the parsed JSON error.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`HTTP ${status}`);
  }
}

// The <T> is a promise: the caller decides what type comes back.
//   apiGet<Dogodek[]>('/events')  ->  Promise<Dogodek[]>
export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(API_URL + path);
  const data: unknown = await res.json();
  if (!res.ok) throw new ApiError(res.status, data);
  // We promise the caller a T; the real check that the data matches is the
  // developer's job (later: a schema). Here the type is a contract, not a proof.
  return data as T;
}
