import { type ReactNode } from 'react';
import { Badge, Heading, Text } from 'ui';

export interface PageHeaderProps {
  actions?: ReactNode;
  description?: ReactNode;
  eyebrow?: string;
  title: ReactNode;
}

export function PageHeader({
  actions,
  description,
  eyebrow,
  title,
}: PageHeaderProps) {
  return (
    <header className="page-header">
      {eyebrow && <Badge tone="accent">{eyebrow}</Badge>}
      <div className="page-header__row">
        <div className="page-header__text">
          <Heading level={1} size="h1">
            {title}
          </Heading>
          {description && (
            <Text size="md" tone="secondary">
              {description}
            </Text>
          )}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
      </div>
    </header>
  );
}
