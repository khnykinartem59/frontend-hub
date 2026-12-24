import { Card, Text } from 'ui';

import { packages } from '../data/site';

export function PackageList() {
  return (
    <Card padding="md">
      <dl className="package-list">
        {packages.map((item) => (
          <div className="package-row" key={item.path}>
            <dt className="package-row__name">
              <Text as="span" weight="semibold">
                {item.name}
              </Text>
              <code>{item.path}</code>
            </dt>
            <dd>
              <Text size="sm" tone="secondary">
                {item.purpose}
              </Text>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
