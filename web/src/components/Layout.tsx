import type { ReactNode } from 'react';
import { Link } from 'react-router';

// `children` is a prop like any other: whatever the parent puts BETWEEN
// <Layout> and </Layout> arrives here. Layout does not know (or care) what it is.
interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="app">
      <header>
        <Link to="/" className="logo">
          Dogodki
        </Link>
      </header>
      <main>{children}</main>
    </div>
  );
}
