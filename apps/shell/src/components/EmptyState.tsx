import { type ReactNode } from 'react';
import { Card, Heading, Text } from 'ui';

export interface EmptyStateProps {
  action?: ReactNode;
  description: ReactNode;
  level?: 1 | 2;
  title: ReactNode;
}

export function EmptyState({
  action,
  description,
  title,
  level = 2,
}: EmptyStateProps) {
  return (
    <Card className="empty-state" padding="lg" variant="accent">
      <Heading level={level} size="h3">
        {title}
      </Heading>
      <Text tone="secondary">{description}</Text>
      {action && <div className="empty-state__action">{action}</div>}
    </Card>
  );
}
