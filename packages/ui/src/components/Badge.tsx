import type { HTMLAttributes, ReactNode } from 'react';

import { classNames } from '../lib/classNames';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  dot?: boolean;
  tone?: BadgeTone;
}

export function Badge({
  children,
  className,
  dot = false,
  tone = 'neutral',
  ...props
}: BadgeProps) {
  return (
    <span
      className={classNames('fh-badge', `fh-badge--${tone}`, className)}
      {...props}
    >
      {dot && <span aria-hidden="true" className="fh-badge__dot" />}
      {children}
    </span>
  );
}
