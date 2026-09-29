import type { ComponentProps } from 'react';

type Variant = 'primary' | 'secondary' | 'chip' | 'link';

// Every prop a <button> accepts, plus our own `variant`.
interface ButtonProps extends ComponentProps<'button'> {
  variant?: Variant;
}

// The one button of the app. It adds its look and passes EVERYTHING else
// through to <button>: onClick, disabled, aria-*, ref (a normal prop in React 19) …
// Default type="button": inside a <form> a plain <button> would submit it.
export function Button({ variant = 'secondary', type = 'button', className, ...rest }: ButtonProps) {
  const classes = ['btn', `btn-${variant}`, className].filter(Boolean).join(' ');
  return <button type={type} className={classes} {...rest} />;
}
