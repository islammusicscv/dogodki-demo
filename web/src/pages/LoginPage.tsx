import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { ErrorMessage } from '../components/States';

// A minimal login so the demo can buy tickets. The form reads its values once,
// on submit (FormData). Controlled forms and validation are the topic of FE 5.
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => login(email, password),
    onSuccess: () => navigate('/'),
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    submit.mutate({ email: String(form.get('email')), password: String(form.get('password')) });
  }

  return (
    <form className="login" onSubmit={handleSubmit}>
      <h1>Prijava</h1>
      <label>
        E-pošta
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Geslo
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {submit.isError && <ErrorMessage error={submit.error} />}
      <button type="submit" className="primary" disabled={submit.isPending}>
        {submit.isPending ? 'Prijavljam …' : 'Prijava'}
      </button>
    </form>
  );
}
