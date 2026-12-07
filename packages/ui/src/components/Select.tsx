import {
  forwardRef,
  useId,
  type SelectHTMLAttributes,
} from 'react';

import { classNames } from '../lib/classNames';

export interface SelectOption {
  disabled?: boolean;
  label: string;
  value: string;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  error?: string;
  hint?: string;
  label?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      className,
      error,
      hint,
      id: providedId,
      label,
      options,
      placeholder,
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
            'fh-select-shell',
            error && 'fh-select-shell--error',
          )}
        >
          <select
            aria-describedby={descriptionId}
            aria-invalid={Boolean(error)}
            className="fh-select"
            id={id}
            ref={ref}
            {...props}
          >
            {placeholder && (
              <option disabled value="">
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                disabled={option.disabled}
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="fh-select-shell__chevron" />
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
  },
);
