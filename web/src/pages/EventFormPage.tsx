import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { eventQuery } from '../api/queries';
import { useAuth } from '../auth/AuthContext';
import { ErrorMessage, Loading } from '../components/States';
import { EventForm } from '../forms/EventForm';

// /manage/new -> empty form (create); /manage/:id -> the form filled with event :id (edit).
export function EventFormPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isNew = id === undefined;
  const event = useQuery({ ...eventQuery(Number(id)), enabled: !isNew });

  if (!user || user.role === 'visitor') {
    return <p>Dogodke urejajo organizatorji. <Link to="/login">Prijava</Link></p>;
  }
  if (isNew) {
    return (
      <>
        <h1>Nov dogodek</h1>
        <EventForm />
      </>
    );
  }
  if (event.isPending) return <Loading />;
  if (event.isError) return <ErrorMessage error={event.error} onRetry={() => event.refetch()} />;

  return (
    <>
      <h1>Uredi dogodek</h1>
      {/* key: another event = a fresh form with that event's values (FE 3). */}
      <EventForm key={event.data.id} event={event.data} />
    </>
  );
}
