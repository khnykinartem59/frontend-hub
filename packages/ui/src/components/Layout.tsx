import type { HTMLAttributes } from 'react';

import { classNames } from '../lib/classNames';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'full';
}

export function Container({
  className,
  size = 'lg',
  ...props
}: ContainerProps) {
  return (
    <div
      className={classNames('fh-container', `fh-container--${size}`, className)}
      {...props}
    />
  );
}

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  align?: 'start' | 'center' | 'end' | 'stretch';
  direction?: 'row' | 'column';
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  wrap?: boolean;
}

export function Stack({
  align = 'stretch',
  className,
  direction = 'column',
  gap = 'md',
  wrap = false,
  ...props
}: StackProps) {
  return (
    <div
      className={classNames(
        'fh-stack',
        `fh-stack--${direction}`,
        `fh-stack--gap-${gap}`,
        `fh-stack--align-${align}`,
        wrap && 'fh-stack--wrap',
        className,
      )}
      {...props}
    />
  );
}

export function Divider({
  className,
  ...props
}: HTMLAttributes<HTMLHRElement>) {
  return <hr className={classNames('fh-divider', className)} {...props} />;
}
