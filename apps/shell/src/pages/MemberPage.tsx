import { useParams } from 'react-router-dom';
import {
  Badge,
  Card,
  CardBody,
  Divider,
  Heading,
  Stack,
  Text,
} from 'ui';

import { EmptyState } from '../components/EmptyState';
import { LinkButton } from '../components/LinkButton';
import { PageHeader } from '../components/PageHeader';
import { ProjectCard } from '../components/ProjectCard';
import { SectionHeading } from '../components/SectionHeading';
import { getMemberById } from '../data/members';
import { getProjectById } from '../data/projects';

export default function MemberPage() {
  const { memberId } = useParams();
  const member = getMemberById(memberId);

  if (!member) {
    return (
      <div className="page">
        <EmptyState
          action={<LinkButton to="/members">К списку участников</LinkButton>}
          description="Возможно, ссылка устарела или участник ещё не добавлен."
          title="Участник не найден"
        />
      </div>
    );
  }

  const project = getProjectById(member.projectId);

  return (
    <div className="page">
      <PageHeader
        actions={
          <LinkButton to={`/projects/${member.projectId}`} variant="secondary">
            Проект участника
          </LinkButton>
        }
        description={member.bio}
        eyebrow={member.role}
        title={member.name}
      />

      <div className="detail-grid">
        <Card padding="md">
          <CardBody>
            <Heading level={2} size="h3">
              Фокус
            </Heading>
            <Text tone="secondary">{member.focus}</Text>
            <Divider />
            <Heading level={2} size="h3">
              Навыки
            </Heading>
            <Stack direction="row" gap="sm" wrap>
              {member.skills.map((skill) => (
                <Badge key={skill} tone="accent">
                  {skill}
                </Badge>
              ))}
            </Stack>
          </CardBody>
        </Card>

        <Card padding="md">
          <CardBody>
            <Heading level={2} size="h3">
              Стек
            </Heading>
            <Stack direction="row" gap="sm" wrap>
              {member.stack.map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </Stack>
            <Divider />
            <Heading level={2} size="h3">
              Ссылки
            </Heading>
            <Stack gap="sm">
              {member.links.map((link) => (
                <a
                  className="text-link"
                  href={link.href}
                  key={link.label}
                  rel="noreferrer"
                  target="_blank"
                >
                  {link.label}
                </a>
              ))}
            </Stack>
          </CardBody>
        </Card>
      </div>

      {project && (
        <section className="page-section">
          <SectionHeading
            description="Проект, за который участник отвечает в рамках платформы."
            title="Проект участника"
          />
          <div className="project-grid project-grid--single">
            <ProjectCard project={project} />
          </div>
        </section>
      )}
    </div>
  );
}
