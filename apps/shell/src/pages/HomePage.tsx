import { Heading, Stack, Text } from 'ui';

import { ArrowRightIcon } from '../components/Icons';
import { LinkButton } from '../components/LinkButton';
import { MemberCard } from '../components/MemberCard';
import { ProjectCard } from '../components/ProjectCard';
import { SectionHeading } from '../components/SectionHeading';
import { members } from '../data/members';
import { projects } from '../data/projects';

export default function HomePage() {
  return (
    <div className="page page--home">
      <section className="hero">
        <Heading level={1} size="display">
          Frontend <span>Hub</span>
        </Heading>
        <Text className="hero__lead" size="lg">
          Четыре студенческих проекта на одной платформе. Открывайте приложения
          и знакомьтесь с командой.
        </Text>
        <Stack direction="row" gap="sm" wrap>
          <LinkButton endIcon={<ArrowRightIcon />} to="/projects">
            Смотреть проекты
          </LinkButton>
          <LinkButton to="/about" variant="ghost">
            О платформе
          </LinkButton>
        </Stack>
      </section>

      <section className="page-section">
        <SectionHeading
          action={
            <LinkButton size="sm" to="/projects" variant="secondary">
              Все проекты
            </LinkButton>
          }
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
