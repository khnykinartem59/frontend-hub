import { classNames } from '../lib/classNames';

import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from 'react';

export interface NavItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  icon?: ReactNode;
}

export function NavItem({
  active = false,
  children,
  className,
  icon,
  ...props
}: NavItemProps) {
  return (
    <a
      aria-current={active ? 'page' : undefined}
      className={classNames(
        'fh-nav-item',
        active && 'fh-nav-item--active',
        className,
      )}
      {...props}
    >
      {icon && <span className="fh-nav-item__icon">{icon}</span>}
      <span>{children}</span>
    </a>
  );
}

export interface SegmentProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function Segment({
  active = false,
  children,
  className,
  type = 'button',
  ...props
}: SegmentProps) {
  return (
    <button
      aria-pressed={active}
      className={classNames(
        'fh-segment',
        active && 'fh-segment--active',
        className,
      )}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export interface SegmentedControlProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
}

export function SegmentedControl({
  className,
  label,
  ...props
}: SegmentedControlProps) {
  return (
    <div
      aria-label={label}
      className={classNames('fh-segmented-control', className)}
      role="group"
      {...props}
    />
  );
}
