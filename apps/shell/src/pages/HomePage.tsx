import { Badge, Card, Divider, Heading, Stack, Text } from 'ui';

import { ArrowRightIcon, ShieldIcon } from '../components/Icons';
import { LinkButton } from '../components/LinkButton';
import { MemberCard } from '../components/MemberCard';
import { ProjectCard } from '../components/ProjectCard';
import { SectionHeading } from '../components/SectionHeading';
import { members } from '../data/members';
import { projects } from '../data/projects';
import { platformStats, platformTech } from '../data/site';

export default function HomePage() {
  return (
    <div className="page page--home">
      <section className="hero">
        <div className="hero__content">
          <Badge tone="accent">Учебная платформа · Frontend Hub</Badge>
          <Heading level={1} size="display">
            Четыре проекта — одна оболочка
          </Heading>
          <Text className="hero__lead" size="lg" tone="secondary">
            Frontend Hub объединяет четыре самостоятельных учебных проекта в
            едином интерфейсе: общая навигация, общий UI Kit и переход в нужный
            модуль без полной перезагрузки страницы.
          </Text>
          <Stack direction="row" gap="md" wrap>
            <LinkButton
              endIcon={<ArrowRightIcon />}
              size="lg"
              to="/projects"
            >
              Смотреть проекты
            </LinkButton>
            <LinkButton size="lg" to="/docs" variant="secondary">
              Как устроено
            </LinkButton>
          </Stack>
          <Stack direction="row" gap="sm" wrap>
            {platformTech.slice(0, 5).map((item) => (
              <Badge key={item}>{item}</Badge>
            ))}
          </Stack>
        </div>

        <Card className="hero__panel" padding="lg" variant="accent">
          <Text size="sm" tone="muted">
            Платформа в цифрах
          </Text>
          <div className="stat-grid">
            {platformStats.map((stat) => (
              <div className="stat" key={stat.label}>
                <span className="stat__value">{stat.value}</span>
                <Text size="xs" tone="muted">
                  {stat.label}
                </Text>
              </div>
            ))}
          </div>
          <Divider />
          <Stack align="center" direction="row" gap="sm">
            <ShieldIcon />
            <Text size="sm" tone="secondary">
              Ошибка отдельного модуля перехватывается и не роняет платформу.
            </Text>
          </Stack>
        </Card>
      </section>

      <section className="page-section">
        <SectionHeading
          action={
            <LinkButton size="sm" to="/projects" variant="secondary">
              Все проекты
            </LinkButton>
          }
          description="Каждый проект — отдельный workspace-пакет, подключённый к общей оболочке."
          title="Проекты команды"
        />
        <div className="project-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      <section className="page-section">
        <SectionHeading
          action={
            <LinkButton size="sm" to="/members" variant="secondary">
              Вся команда
            </LinkButton>
          }
          description="Четыре разработчика, четыре зоны ответственности и общая архитектура."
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
