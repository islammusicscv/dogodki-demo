import type { ComponentProps } from 'react';

// Every prop an <input> accepts, plus a label. `id` is required: it ties
// <label htmlFor> to the input (click on the label focuses the field,
// a screen reader reads the label).
interface InputProps extends ComponentProps<'input'> {
  label: string;
  id: string;
  hideLabel?: boolean; // label only for screen readers (e.g. a search field)
}

export function Input({ label, id, hideLabel = false, className, ...rest }: InputProps) {
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>
        {label}
      </label>
      {/* value, onChange, type, placeholder, required, ref … all arrive here */}
      <input id={id} className={['input', className].filter(Boolean).join(' ')} {...rest} />
    </div>
  );
}
