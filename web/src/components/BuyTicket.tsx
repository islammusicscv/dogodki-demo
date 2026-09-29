import { Link } from 'react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPost } from '../api/client';
import type { Dogodek, Vstopnica } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { formatPrice } from '../format';
import { Badge } from './Badge';
import { ErrorMessage } from './States';
import { Button } from './ui/Button';

interface BuyTicketProps {
  event: Dogodek;
}

export function BuyTicket({ event }: BuyTicketProps) {
  const { token, user } = useAuth();
  const queryClient = useQueryClient();

  const buy = useMutation({
    mutationFn: () => apiPost<Vstopnica>(`/events/${event.id}/tickets`, { quantity: 1 }, { token }),
    onSuccess: () => {
      // The server changed data we have cached: free seats and my tickets.
      // Invalidate = mark as stale; whatever is on screen is fetched again.
      // ['events'] also matches ['events', id] (the key is a prefix).
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['tickets', 'me'] });
    },
  });

  if (!user) {
    return (
      <p className="muted">
        <Link to="/login">Prijavi se</Link> kot obiskovalec, da kupiš vstopnico.
      </p>
    );
  }
  if (user.role !== 'visitor') return <p className="muted">Vstopnice kupujejo obiskovalci.</p>;
  if (event.availableSeats === 0) return <Badge tone="red">Razprodano</Badge>;

  const price = event.ticketPriceCents === 0 ? 'brezplačno' : formatPrice(event.ticketPriceCents);
  return (
    <div className="buy">
      <Button variant="primary" onClick={() => buy.mutate()} disabled={buy.isPending}>
        {buy.isPending ? 'Kupujem …' : `Kupi vstopnico (${price})`}
      </Button>
      {buy.isSuccess && (
        <p role="status" className="ok">
          Kupljeno. Koda: <code>{buy.data.code}</code> · <Link to="/tickets">moje vstopnice</Link>
        </p>
      )}
      {buy.isError && <ErrorMessage error={buy.error} />}
    </div>
  );
}
