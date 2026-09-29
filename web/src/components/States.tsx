import type { ReactNode } from 'react';
import { errorMessage } from '../api/client';
import { Button } from './ui/Button';

// The three states every piece of server data has besides "here it is".

export function Loading() {
  return <p role="status" className="state">Nalagam …</p>;
}

interface ErrorMessageProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  return (
    <div role="alert" className="state state-error">
      <span>{errorMessage(error)}</span>
      {onRetry && (
        <Button onClick={onRetry}>Poskusi znova</Button>
      )}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="state state-empty">{children}</p>;
}
