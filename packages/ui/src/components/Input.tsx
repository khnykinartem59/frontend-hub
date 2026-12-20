import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import { classNames } from '../lib/classNames';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  hint?: string;
  label?: string;
  leadingIcon?: ReactNode;
  trailingAction?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    error,
    hint,
    id: providedId,
    label,
    leadingIcon,
    trailingAction,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const descriptionId = error || hint ? `${id}-description` : undefined;

  return (
    <label className={classNames('fh-field', className)} htmlFor={id}>
      {label && <span className="fh-field__label">{label}</span>}
      <span
        className={classNames(
          'fh-input-shell',
          error && 'fh-input-shell--error',
        )}
      >
        {leadingIcon && (
          <span aria-hidden="true" className="fh-input-shell__icon">
            {leadingIcon}
          </span>
        )}
        <input
          aria-describedby={descriptionId}
          aria-invalid={Boolean(error)}
          className="fh-input"
          id={id}
          ref={ref}
          {...props}
        />
        {trailingAction && (
          <span className="fh-input-shell__action">{trailingAction}</span>
        )}
      </span>
      {(error || hint) && (
        <span
          className={classNames(
            'fh-field__hint',
            error && 'fh-field__hint--error',
          )}
          id={descriptionId}
        >
          {error ?? hint}
        </span>
      )}
    </label>
  );
});
