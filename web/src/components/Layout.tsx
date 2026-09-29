import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { Button } from './ui/Button';

// `children` is a prop like any other: whatever the parent puts BETWEEN
// <Layout> and </Layout> arrives here. Layout does not know (or care) what it is.
interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  return (
    <div className="app">
      <a href="#main" className="skip-link">
        Preskoči na vsebino
      </a>
      <header>
        <Link to="/" className="logo">
          Dogodki
        </Link>
        <nav>
          <NavLink to="/" end>
            Vsi dogodki
          </NavLink>
          {user?.role === 'visitor' && <NavLink to="/tickets">Moje vstopnice</NavLink>}
          {(user?.role === 'organizer' || user?.role === 'admin') && <NavLink to="/manage">Moji dogodki</NavLink>}
        </nav>
        <div className="user">
          {user ? (
            <>
              <span className="muted email">{user.email}</span>
              <Button variant="link" onClick={logout}>
                Odjava
              </Button>
            </>
          ) : (
            <NavLink to="/login">Prijava</NavLink>
          )}
        </div>
      </header>
      {/* tabIndex -1: the skip link can move focus here. */}
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
