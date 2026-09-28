// Amount in cents as euros, written out so it is identical in every browser:
// 1800 -> "18,00 €"
export function formatPrice(cents: number): string {
  return `${Math.trunc(cents / 100)},${String(cents % 100).padStart(2, '0')} €`;
}

// ISO date -> Slovenian date and time, e.g. "12. 11. 2026 ob 19:00"
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('sl-SI', { day: 'numeric', month: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' });
  return `${date} ob ${time}`;
}
