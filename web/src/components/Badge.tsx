import type { ReactNode } from 'react';

// A union type limits `tone` to the two colours the CSS actually has.
interface BadgeProps {
  tone: 'green' | 'red';
  children: ReactNode;
}

export function Badge({ tone, children }: BadgeProps) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
