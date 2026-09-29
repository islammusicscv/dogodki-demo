import { errorMessage, serverMessages } from '../../api/client';

// Under a field: the client-side message for that field.
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      {message}
    </p>
  );
}

// Under the form: what the SERVER said. Every message of a 400, not just "error".
export function FormError({ error }: { error: unknown }) {
  if (!error) return null;
  const messages = serverMessages(error);
  return (
    <div role="alert" className="state state-error form-error">
      {messages.length > 0 ? (
        <>
          <strong>Strežnik je zavrnil:</strong>
          <ul>
            {messages.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </>
      ) : (
        <span>{errorMessage(error)}</span>
      )}
    </div>
  );
}
