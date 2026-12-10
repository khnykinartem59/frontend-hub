import { Badge, Card, Divider, Text } from 'ui';

import { PageHeader } from '../components/PageHeader';
import { SectionHeading } from '../components/SectionHeading';
import {
  commands,
  contractRules,
  gitWorkflow,
  packages,
} from '../data/site';

export default function DocsPage() {
  return (
    <div className="page">
      <PageHeader
        description="Архитектура monorepo, контракт подключения модулей, команды запуска и правила совместной работы."
        eyebrow="Документация"
        title="Как устроена платформа"
      />

      <section className="page-section">
        <SectionHeading
          description="Корень репозитория — pnpm workspace, в котором живут оболочка, общие пакеты и четыре проекта."
          title="Структура monorepo"
        />
        <Card padding="md">
          <div className="package-list">
            {packages.map((item) => (
              <div className="package-row" key={item.path}>
                <div className="package-row__name">
                  <Text weight="semibold">{item.name}</Text>
                  <Text size="xs" tone="muted">
                    {item.path}
                  </Text>
                </div>
                <Text size="sm" tone="secondary">
                  {item.purpose}
                </Text>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="page-section">
        <SectionHeading
          description="Модуль отдаёт маршруты и метаданные, а Shell подключает их без правок под конкретный проект."
          title="Контракт модулей"
        />
        <Card padding="md">
          <Badge tone="accent">app-contract</Badge>
          <Divider />
          <ul className="check-list">
            {contractRules.map((rule) => (
              <li key={rule}>
                <Text size="sm" tone="secondary">
                  {rule}
                </Text>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section className="page-section">
        <SectionHeading
          description="Все команды запускаются из корня репозитория."
          title="Команды"
        />
        <Card padding="md">
          <div className="command-list">
            {commands.map((item) => (
              <div className="command-row" key={item.command}>
                <div>
                  <Text weight="semibold">{item.title}</Text>
                  <Text size="xs" tone="muted">
                    {item.description}
                  </Text>
                </div>
                <code className="command-row__code">{item.command}</code>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="page-section">
        <SectionHeading
          description="Изменения проходят ревью и попадают в основную ветку только собираемыми."
          title="Git и code review"
        />
        <Card padding="md">
          <ul className="check-list">
            {gitWorkflow.map((rule) => (
              <li key={rule}>
                <Text size="sm" tone="secondary">
                  {rule}
                </Text>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}
