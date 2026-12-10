import { type ReactNode } from 'react';
import { Heading, Text } from 'ui';

export interface SectionHeadingProps {
  action?: ReactNode;
  description?: ReactNode;
  title: ReactNode;
}

export function SectionHeading({
  action,
  description,
  title,
}: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading__text">
        <Heading level={2} size="h2">
          {title}
        </Heading>
        {description && (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        )}
      </div>
      {action && <div className="section-heading__action">{action}</div>}
    </div>
  );
}
