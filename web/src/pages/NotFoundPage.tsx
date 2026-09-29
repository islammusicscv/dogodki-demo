import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <>
      <h1>Strani ni</h1>
      <p>
        Naslov ne obstaja. <Link to="/">Nazaj na dogodke</Link>
      </p>
    </>
  );
}
