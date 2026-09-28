import { config } from '../config';

// seed.json holds relative dates ("in 45 days at 19:00"), so the demo data is
// always in the future. SEED_DATE=2026-10-01 fixes "today" (tests, screenshots).
export function relativeDate(days: number, time: string): string {
  const date = config.seedDate ? new Date(`${config.seedDate}T00:00`) : new Date();
  date.setDate(date.getDate() + days);
  const [hours, minutes] = time.split(':').map(Number);
  date.setHours(hours, minutes, 0, 0); // local time of the machine
  return date.toISOString(); // stored in UTC
}
