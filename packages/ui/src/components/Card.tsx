import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import { classNames } from '../lib/classNames';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  variant?: 'default' | 'elevated' | 'accent';
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  {
    children,
    className,
    interactive = false,
    padding = 'md',
    selected = false,
    variant = 'default',
    ...props
  },
  ref,
) {
  return (
    <article
      aria-current={selected || undefined}
      className={classNames(
        'fh-card',
        `fh-card--${variant}`,
        `fh-card--padding-${padding}`,
        interactive && 'fh-card--interactive',
        selected && 'fh-card--selected',
        className,
      )}
      ref={ref}
      {...props}
    >
      {children}
    </article>
  );
});

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  imageAlt?: string;
  imageSrc?: string;
}

export function CardMedia({
  children,
  className,
  imageAlt = '',
  imageSrc,
  ...props
}: CardMediaProps) {
  return (
    <div className={classNames('fh-card-media', className)} {...props}>
      {imageSrc && <img alt={imageAlt} src={imageSrc} />}
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={classNames('fh-card-header', className)} {...props} />;
}

export function CardBody({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={classNames('fh-card-body', className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={classNames('fh-card-footer', className)} {...props} />;
}
