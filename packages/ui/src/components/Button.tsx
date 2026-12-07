import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

import { classNames } from '../lib/classNames';

import { Spinner } from './Spinner';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  endIcon?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  size?: ButtonSize;
  startIcon?: ReactNode;
  variant?: ButtonVariant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      className,
      disabled,
      endIcon,
      fullWidth = false,
      loading = false,
      size = 'md',
      startIcon,
      type = 'button',
      variant = 'primary',
      ...props
    },
    ref,
  ) {
    return (
      <button
        aria-busy={loading || undefined}
        className={classNames(
          'fh-button',
          `fh-button--${variant}`,
          `fh-button--${size}`,
          fullWidth && 'fh-button--full-width',
          className,
        )}
        disabled={disabled || loading}
        ref={ref}
        type={type}
        {...props}
      >
        {loading ? (
          <Spinner label="Выполняется" size="sm" />
        ) : (
          startIcon && <span className="fh-button__icon">{startIcon}</span>
        )}
        <span>{children}</span>
        {!loading && endIcon && (
          <span className="fh-button__icon">{endIcon}</span>
        )}
      </button>
    );
  },
);
