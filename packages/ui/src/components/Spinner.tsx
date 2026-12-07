import type { HTMLAttributes } from 'react';

import { classNames } from '../lib/classNames';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  label?: string;
  size?: SpinnerSize;
}

export function Spinner({
  className,
  label = 'Загрузка',
  size = 'md',
  ...props
}: SpinnerProps) {
  return (
    <span
      aria-label={label}
      className={classNames('fh-spinner', `fh-spinner--${size}`, className)}
      role="status"
      {...props}
    />
  );
}
