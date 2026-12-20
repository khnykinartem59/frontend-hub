import { type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

export type LinkButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type LinkButtonSize = 'sm' | 'md' | 'lg';

export interface LinkButtonProps extends Omit<LinkProps, 'className'> {
  children: ReactNode;
  className?: string;
  endIcon?: ReactNode;
  fullWidth?: boolean;
  size?: LinkButtonSize;
  startIcon?: ReactNode;
  variant?: LinkButtonVariant;
}

export function LinkButton({
  children,
  className,
  endIcon,
  fullWidth = false,
  size = 'md',
  startIcon,
  variant = 'primary',
  ...props
}: LinkButtonProps) {
  const classes = [
    'fh-button',
    `fh-button--${variant}`,
    `fh-button--${size}`,
    fullWidth ? 'fh-button--full-width' : null,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Link className={classes} {...props}>
      {startIcon && <span className="fh-button__icon">{startIcon}</span>}
      <span>{children}</span>
      {endIcon && <span className="fh-button__icon">{endIcon}</span>}
    </Link>
  );
}
