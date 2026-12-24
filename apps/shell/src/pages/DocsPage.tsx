import { Badge, Card, Text } from 'ui';

import { PackageList } from '../components/PackageList';
import { PageHeader } from '../components/PageHeader';
import { SectionHeading } from '../components/SectionHeading';
import { commands, contractRules, gitWorkflow } from '../data/site';

export default function DocsPage() {
  return (
    <div className="page">
      <PageHeader
        description="Здесь собраны правила подключения проектов, команды для локального запуска и порядок проверки изменений."
        eyebrow="Документация"
        title="Как устроена платформа"
      />

      <section className="page-section">
        <SectionHeading
          description="Корень репозитория — pnpm workspace, в котором живут оболочка, общие пакеты и четыре проекта."
          title="Структура monorepo"
        />
        <PackageList />
      </section>

      <section className="page-section">
        <SectionHeading
          description="Модуль отдаёт маршруты и метаданные, а Shell подключает их без правок под конкретный проект."
          title="Контракт модулей"
        />
        <Card padding="md">
          <Badge tone="accent">app-contract</Badge>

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
          description="Установите зависимости, затем запустите приложение. Выполняйте команды из корня репозитория."
          title="Команды"
        />
        <Card padding="md">
          <div className="command-list">
            {[
              ...commands,
              {
                title: 'Полная проверка',
                command: 'pnpm check',
                description:
                  'Проверяет типы, правила ESLint и форматирование, запускает тесты и сборку.',
              },
            ].map((item) => (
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
          description="Открывайте небольшие PR из своей ветки в dev. Укажите, что изменилось и как это проверить. Попросите другого участника провести ревью."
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
