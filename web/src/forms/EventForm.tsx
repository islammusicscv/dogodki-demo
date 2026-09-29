import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { apiPatch, apiPost } from '../api/client';
import type { Dogodek, DogodekVnos } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/ui/Button';
import { FieldError, FormError } from '../components/ui/FormError';
import { Input } from '../components/ui/Input';
import { eventSchema, toFormValues, toRequestBody, type EventFormOutput } from './eventSchema';

interface EventFormProps {
  event?: Dogodek; // missing: new event (POST); given: edit this one (PATCH)
}

// One form, two modes. The fields are controlled by react-hook-form:
// it holds the values, runs the zod schema on submit and knows the errors.
export function EventForm({ event }: EventFormProps) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(eventSchema), defaultValues: toFormValues(event) });

  const save = useMutation({
    // The branch that decides create vs. update: an existing event must be PATCHed
    // on ITS id, otherwise "edit" silently creates a copy.
    mutationFn: (body: DogodekVnos) =>
      event
        ? apiPatch<Dogodek>(`/events/${event.id}`, body, { token })
        : apiPost<Dogodek>('/events', body, { token }),
    onSuccess: (saved) => {
      // The response IS the saved event (from the server, not a guess):
      // put it in the cache, so the detail page shows it at once.
      queryClient.setQueryData(['events', saved.id], saved);
      queryClient.invalidateQueries({ queryKey: ['events'], exact: true }); // the list
      navigate(`/events/${saved.id}`);
    },
    // On error nothing is reset: the user's input stays, ready to fix.
  });

  // Runs only when the schema passed: values are already converted (ISO date, cents).
  function onValid(values: EventFormOutput) {
    save.mutate(toRequestBody(values));
  }

  // aria-invalid + aria-describedby: a screen reader says the field is wrong and why.
  const invalid = (name: keyof typeof errors) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': `${name}-error` } : {};

  return (
    // noValidate: the browser's own bubbles off; our schema decides and shows messages.
    <form className="form" noValidate onSubmit={handleSubmit(onValid)}>
      <Input id="title" label="Naslov" {...invalid('title')} {...register('title')} />
      <FieldError id="title-error" message={errors.title?.message} />

      <Input id="venue" label="Prizorišče" {...invalid('venue')} {...register('venue')} />
      <FieldError id="venue-error" message={errors.venue?.message} />

      <div className="form-row">
        <div>
          <Input id="startsAt" label="Začetek" type="datetime-local" {...invalid('startsAt')} {...register('startsAt')} />
          <FieldError id="startsAt-error" message={errors.startsAt?.message} />
        </div>
        <div>
          <Input id="capacity" label="Število mest" inputMode="numeric" {...invalid('capacity')} {...register('capacity')} />
          <FieldError id="capacity-error" message={errors.capacity?.message} />
        </div>
        <div>
          <Input id="price" label="Cena (€)" inputMode="decimal" {...invalid('price')} {...register('price')} />
          <FieldError id="price-error" message={errors.price?.message} />
        </div>
      </div>

      <FormError error={save.error} />

      <div className="form-actions">
        {/* While the request is on its way a second click does nothing. */}
        <Button type="submit" variant="primary" disabled={save.isPending}>
          {save.isPending ? 'Shranjujem …' : 'Shrani'}
        </Button>
        <Button onClick={() => navigate(-1)}>Prekliči</Button>
      </div>
    </form>
  );
}
