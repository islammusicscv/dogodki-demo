import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { ErrorMessage } from '../components/States';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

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
      <Input id="email" label="E-pošta" name="email" type="email" autoComplete="username" required />
      <Input id="password" label="Geslo" name="password" type="password" autoComplete="current-password" required />
      {submit.isError && <ErrorMessage error={submit.error} />}
      <Button type="submit" variant="primary" disabled={submit.isPending}>
        {submit.isPending ? 'Prijavljam …' : 'Prijava'}
      </Button>
    </form>
  );
}
