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

import { ArrowUpRightIcon } from './Icons';
import { LinkButton } from './LinkButton';
import { ProjectCover } from './ProjectCover';

export interface ProjectCardProps {
  project: Project;
  level?: 2 | 3;
}

export function ProjectCard({ project, level = 3 }: ProjectCardProps) {
  return (
    <Card className="project-card" interactive padding="none">
      <ProjectCover project={project} />
      <CardHeader>
        <Heading level={level} size="h3">
          {project.title}
        </Heading>
        <Badge dot tone={project.status === 'ready' ? 'success' : 'warning'}>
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
        <Text size="xs" tone="muted" className="project-card__author">
          {project.author}
        </Text>
      </CardBody>
      <CardFooter>
        <LinkButton
          size="sm"
          aria-label={`Подробнее о проекте ${project.title}`}
          to={`/projects/${project.id}`}
          variant="secondary"
        >
          Подробнее
        </LinkButton>
        <LinkButton
          endIcon={<ArrowUpRightIcon height={16} width={16} />}
          size="sm"
          aria-label={`Открыть ${project.title}`}
          to={project.appRoute}
        >
          Открыть
        </LinkButton>
      </CardFooter>
    </Card>
  );
}
