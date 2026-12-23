import { Badge, Card, CardBody, Heading, Stack, Text } from 'ui';

import { LinkButton } from '../components/LinkButton';
import { MemberCard } from '../components/MemberCard';
import { PageHeader } from '../components/PageHeader';
import { SectionHeading } from '../components/SectionHeading';
import { members } from '../data/members';
import {
  packages,
  platformPrinciples,
  platformStats,
  platformTech,
} from '../data/site';

export default function AboutPage() {
  return (
    <div className="page">
      <PageHeader
        description="Frontend Hub — это учебный проект полного цикла: команда сама проектирует monorepo, оболочку, дизайн-систему и подключает четыре самостоятельных проекта в единую платформу."
        eyebrow="О платформе"
        title="Одна оболочка для четырёх проектов"
      />

      <dl className="platform-stats">
        {platformStats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <section className="page-section">
        <SectionHeading
          description="Базовые договорённости, на которых держится вся платформа."
          title="Принципы"
        />
        <div className="feature-grid">
          {platformPrinciples.map((principle) => (
            <Card key={principle.title} padding="md">
              <CardBody>
                <Heading level={3} size="h3">
                  {principle.title}
                </Heading>
                <Text size="sm" tone="secondary">
                  {principle.description}
                </Text>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      <section className="page-section">
        <SectionHeading
          description="Обязательный технологический стек платформы."
          title="Технологии"
        />
        <Stack direction="row" gap="sm" wrap>
          {platformTech.map((item) => (
            <Badge key={item} tone="accent">
              {item}
            </Badge>
          ))}
        </Stack>
      </section>

      <section className="page-section">
        <SectionHeading
          action={
            <LinkButton size="sm" to="/docs" variant="secondary">
              Документация
            </LinkButton>
          }
          description="Логическое разделение общей платформы и проектных модулей."
          title="Структура workspace"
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
          action={
            <LinkButton size="sm" to="/members" variant="secondary">
              Все участники
            </LinkButton>
          }
          description="У каждого участника своя зона ответственности на этапе общей платформы."
          title="Команда"
        />
        <div className="member-grid">
          {members.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      </section>
    </div>
  );
}
