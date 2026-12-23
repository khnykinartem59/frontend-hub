import { Badge, Card, CardBody, Heading, Stack, Text } from 'ui';

import { LinkButton } from '../components/LinkButton';
import { MemberCard } from '../components/MemberCard';
import { PackageList } from '../components/PackageList';
import { PageHeader } from '../components/PageHeader';
import { SectionHeading } from '../components/SectionHeading';
import { members } from '../data/members';
import { platformPrinciples, platformStats, platformTech } from '../data/site';

export default function AboutPage() {
  return (
    <div className="page">
      <PageHeader
        description="Разработчики создали общий интерфейс и подключили к нему свои приложения. У каждого проекта своё устройство, а навигация и оформление остаются знакомыми."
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
        <SectionHeading title="Принципы" />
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
        <SectionHeading title="Технологии" />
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
        <PackageList />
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
