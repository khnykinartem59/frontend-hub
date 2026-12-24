import { useParams } from 'react-router-dom';
import { Badge, Card, Heading, Stack, Text } from 'ui';

import { EmptyState } from '../components/EmptyState';
import { ArrowUpRightIcon } from '../components/Icons';
import { LinkButton } from '../components/LinkButton';
import { MemberAvatar } from '../components/MemberAvatar';
import { ProjectCover } from '../components/ProjectCover';
import { getMemberById } from '../data/members';
import { getProjectById, projectStatusLabel } from '../data/projects';
import './details.css';

export default function ProjectPage() {
  const { projectId } = useParams();
  const project = getProjectById(projectId);

  if (!project) {
    return (
      <div className="page">
        <EmptyState
          level={1}
          action={<LinkButton to="/projects">К каталогу проектов</LinkButton>}
          description="Возможно, ссылка устарела или проект ещё не подключён."
          title="Проект не найден"
        />
      </div>
    );
  }

  const author = getMemberById(project.authorId);

  return (
    <div className="page">
      <div className="detail-grid">
        <section className="project-intro">
          <Stack direction="row" gap="sm" wrap>
            <Badge tone="accent">{project.category}</Badge>
            <Badge
              dot
              tone={project.status === 'ready' ? 'success' : 'warning'}
            >
              {projectStatusLabel[project.status]}
            </Badge>
          </Stack>
          <Heading level={1} size="h1">
            {project.title}
          </Heading>
          <Text tone="secondary" size="lg">
            {project.tagline}
          </Text>
          <Text tone="secondary">{project.description}</Text>
          {project.technologyDescription && (
            <Text tone="secondary">{project.technologyDescription}</Text>
          )}
          <Stack direction="row" gap="sm" wrap>
            {project.tech.map((tech) => (
              <Badge key={tech}>{tech}</Badge>
            ))}
          </Stack>
          <LinkButton endIcon={<ArrowUpRightIcon />} to={project.appRoute}>
            Открыть проект
          </LinkButton>
        </section>
        <Card className="project-owner" padding="none">
          <ProjectCover project={project} />
          <div className="owner-row">
            <MemberAvatar name={project.author} />
            <div>
              <Text tone="muted" size="sm">
                Автор проекта
              </Text>
              <Text weight="semibold">{project.author}</Text>
            </div>
            {author && (
              <LinkButton
                size="sm"
                to={`/members/${author.id}`}
                variant="secondary"
              >
                Профиль участника
              </LinkButton>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
