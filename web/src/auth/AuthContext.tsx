import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, apiGet, apiPost } from '../api/client';
import type { Uporabnik } from '../api/types';

// Who is logged in, available to every component without passing props
// through every level. (Forms get their own unit: FE 5.)

interface AuthValue {
  token: string | null;
  user: Uporabnik | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

// sessionStorage: survives a reload, gone when the tab closes.
// Any script on the page can read it — the trade-off from BE 4.
const TOKEN_KEY = 'dogodki.token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY));

  const me = useQuery({
    queryKey: ['auth', 'me', token],
    queryFn: ({ signal }) => apiGet<Uporabnik>('/auth/me', { token, signal }),
    enabled: token !== null,
  });

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    queryClient.removeQueries({ queryKey: ['tickets'] });
  }

  // An expired token answers 401: forget it instead of showing a broken session.
  const expired = me.error instanceof ApiError && me.error.status === 401;
  useEffect(() => {
    if (expired) logout();
  }, [expired]); // eslint-disable-line react-hooks/exhaustive-deps -- logout only calls setters

  async function login(email: string, password: string) {
    const { accessToken } = await apiPost<{ accessToken: string }>('/auth/login', { email, password });
    sessionStorage.setItem(TOKEN_KEY, accessToken);
    setToken(accessToken);
  }

  const value: AuthValue = { token, user: me.data ?? null, login, logout };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (value === null) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
