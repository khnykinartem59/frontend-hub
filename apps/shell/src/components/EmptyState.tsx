import { type ReactNode } from 'react';
import { Card, Heading, Text } from 'ui';

export interface EmptyStateProps {
  action?: ReactNode;
  description: ReactNode;
  title: ReactNode;
}

export function EmptyState({ action, description, title }: EmptyStateProps) {
  return (
    <Card className="empty-state" padding="lg" variant="accent">
      <Heading level={2} size="h3">
        {title}
      </Heading>
      <Text tone="secondary">{description}</Text>
      {action && <div className="empty-state__action">{action}</div>}
    </Card>
  );
}
