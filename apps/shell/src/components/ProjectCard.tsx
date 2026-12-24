import {
  Badge,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Heading,
  Stack,
  Text,
} from 'ui';

import { type Project, projectStatusLabel } from '../data/projects';

import { ArrowRightIcon } from './Icons';
import { LinkButton } from './LinkButton';

export interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card className="project-card" interactive padding="md">
      <div
        aria-hidden="true"
        className={`project-card__cover project-card__cover--${project.accent}`}
      >
        {project.cover ? (
          <img alt="" loading="lazy" src={project.cover} />
        ) : (
          <span>{project.monogram}</span>
        )}
      </div>
      <CardHeader>
        <div className="project-card__title">
          <Badge tone="accent">{project.category}</Badge>
          <Heading level={3} size="h3">
            {project.title}
          </Heading>
        </div>
        <Badge tone={project.status === 'ready' ? 'success' : 'warning'}>
          {projectStatusLabel[project.status]}
        </Badge>
      </CardHeader>
      <CardBody>
        <Text size="sm" tone="secondary">
          {project.tagline}
        </Text>
        <Stack direction="row" gap="sm" wrap>
          {project.tech.map((item) => (
            <Badge key={item}>{item}</Badge>
          ))}
        </Stack>
        <Text size="xs" tone="muted">
          Автор · {project.author}
        </Text>
      </CardBody>
      <CardFooter>
        <LinkButton
          size="sm"
          to={`/projects/${project.id}`}
          variant="secondary"
        >
          Подробнее
        </LinkButton>
        <LinkButton
          endIcon={<ArrowRightIcon height={16} width={16} />}
          size="sm"
          to={project.appRoute}
        >
          Открыть
        </LinkButton>
      </CardFooter>
    </Card>
  );
}
