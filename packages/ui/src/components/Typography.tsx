import type {
  HTMLAttributes,
  ReactNode,
  ElementType,
  ComponentPropsWithoutRef,
} from 'react';

import { classNames } from '../lib/classNames';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'display' | 'h1' | 'h2' | 'h3';
export type TextSize = 'xs' | 'sm' | 'md' | 'lg';
export type TextTone = 'primary' | 'secondary' | 'muted' | 'accent';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
  level?: HeadingLevel;
  size?: HeadingSize;
}

export function Heading({
  children,
  className,
  level = 2,
  size = 'h2',
  ...props
}: HeadingProps) {
  const Tag = `h${level}` as ElementType;

  return (
    <Tag
      className={classNames('fh-heading', `fh-heading--${size}`, className)}
      {...props}
    >
      {children}
    </Tag>
  );
}

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  as?: 'p' | 'span' | 'div';
  children: ReactNode;
  size?: TextSize;
  tone?: TextTone;
  weight?: 'regular' | 'medium' | 'semibold';
}

export function Text({
  as: Tag = 'p',
  children,
  className,
  size = 'md',
  tone = 'primary',
  weight = 'regular',
  ...props
}: TextProps) {
  return (
    <Tag
      className={classNames(
        'fh-text',
        `fh-text--${size}`,
        `fh-text--${tone}`,
        `fh-text--${weight}`,
        className,
      )}
      {...(props as ComponentPropsWithoutRef<typeof Tag>)}
    >
      {children}
    </Tag>
  );
}
