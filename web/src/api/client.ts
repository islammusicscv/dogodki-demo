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

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  token?: string | null;
  // From an AbortController: lets the caller cancel a request it no longer needs.
  signal?: AbortSignal;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const res = await fetch(API_URL + path, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });
  const data: unknown = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new ApiError(res.status, data);
  // We promise the caller a T; the real check that the data matches is the
  // developer's job (later: a schema). Here the type is a contract, not a proof.
  return data as T;
}

// The <T> is a promise: the caller decides what type comes back.
//   apiGet<Dogodek[]>('/events')  ->  Promise<Dogodek[]>
export function apiGet<T>(path: string, options: Pick<RequestOptions, 'token' | 'signal'> = {}): Promise<T> {
  return apiRequest<T>(path, options);
}

export function apiPost<T>(path: string, body: unknown, options: Pick<RequestOptions, 'token'> = {}): Promise<T> {
  return apiRequest<T>(path, { ...options, method: 'POST', body });
}

export function apiPatch<T>(path: string, body: unknown, options: Pick<RequestOptions, 'token'> = {}): Promise<T> {
  return apiRequest<T>(path, { ...options, method: 'PATCH', body });
}

// The messages of a 400 from our API ({ message: string[] }); [] for anything else.
export function serverMessages(error: unknown): string[] {
  if (!(error instanceof ApiError)) return [];
  const message = (error.body as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) return message.filter((m): m is string => typeof m === 'string');
  return typeof message === 'string' ? [message] : [];
}

// One sentence for the user, whatever went wrong.
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const body = error.body as { message?: string | string[] } | null;
    const message = body?.message;
    if (Array.isArray(message)) return message.join(' ');
    if (typeof message === 'string') return message;
    return `Strežnik je vrnil napako ${error.status}.`;
  }
  // fetch itself failed: no response at all (API not running, no network, CORS).
  if (error instanceof TypeError) return 'Strežnik ni dosegljiv.';
  return 'Nekaj je šlo narobe.';
}
