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
import { ArrowUpRightIcon } from '../components/Icons';
import { LinkButton } from '../components/LinkButton';
import { PageHeader } from '../components/PageHeader';
import { getMemberById } from '../data/members';
import { getProjectById, projectStatusLabel } from '../data/projects';

export default function ProjectPage() {
  const { projectId } = useParams();
  const project = getProjectById(projectId);

  if (!project) {
    return (
      <div className="page">
        <EmptyState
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
      <PageHeader
        actions={
          <LinkButton
            endIcon={<ArrowUpRightIcon />}
            to={project.appRoute}
          >
            Открыть проект
          </LinkButton>
        }
        description={project.tagline}
        eyebrow={project.category}
        title={project.title}
      />

      <div className="detail-grid">
        <Card padding="md">
          <CardBody>
            <Stack direction="row" gap="sm" wrap>
              <Badge tone={project.status === 'ready' ? 'success' : 'warning'}>
                {projectStatusLabel[project.status]}
              </Badge>
              {project.tech.map((tech) => (
                <Badge key={tech}>{tech}</Badge>
              ))}
            </Stack>
            <Divider />
            <Heading level={2} size="h3">
              О проекте
            </Heading>
            <Text tone="secondary">{project.description}</Text>
          </CardBody>
        </Card>

        <Card padding="md">
          <CardBody>
            <Heading level={2} size="h3">
              Автор
            </Heading>
            <Text>{project.author}</Text>
            {author && (
              <div>
                <LinkButton
                  size="sm"
                  to={`/members/${author.id}`}
                  variant="ghost"
                >
                  Профиль участника
                </LinkButton>
              </div>
            )}
            <Divider />
            <Heading level={2} size="h3">
              Модуль
            </Heading>
            <Text size="sm" tone="secondary">
              Проект подключается к оболочке по контракту app-contract и
              открывается внутри Shell на отдельном маршруте.
            </Text>
            <div>
              <LinkButton size="sm" to={project.appRoute}>
                Открыть модуль
              </LinkButton>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
