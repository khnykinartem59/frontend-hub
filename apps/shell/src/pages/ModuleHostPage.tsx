import { useParams } from 'react-router-dom';
import {
  Badge,
  Card,
  Divider,
  Heading,
  Stack,
  Text,
} from 'ui';

import { EmptyState } from '../components/EmptyState';
import { LinkButton } from '../components/LinkButton';
import { PageHeader } from '../components/PageHeader';
import { getProjectById } from '../data/projects';

export default function ModuleHostPage() {
  const { projectId } = useParams();
  const project = getProjectById(projectId);

  if (!project) {
    return (
      <div className="page">
        <EmptyState
          action={<LinkButton to="/projects">К каталогу проектов</LinkButton>}
          description="Модуль по этому адресу не найден."
          title="Модуль не найден"
        />
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        actions={
          <LinkButton to={`/projects/${project.id}`} variant="secondary">
            Страница проекта
          </LinkButton>
        }
        description="Точка монтирования проектного модуля внутри общей оболочки."
        eyebrow={`${project.category} · модуль`}
        title={project.title}
      />

      <Card className="module-host" padding="lg" variant="accent">
        <Badge tone="warning">Интеграция ожидается</Badge>
        <Heading level={2} size="h2">
          Здесь откроется модуль «{project.title}»
        </Heading>
        <Text tone="secondary">
          Модуль предоставляет маршруты и метаданные через контракт
          app-contract. Shell подключает их без переписывания оболочки, а ошибка
          модуля изолируется границей ошибок и не роняет платформу.
        </Text>
        <Stack direction="row" gap="sm" wrap>
          {project.tech.map((tech) => (
            <Badge key={tech}>{tech}</Badge>
          ))}
        </Stack>
        <Divider />
        <Stack direction="row" gap="md" wrap>
          <LinkButton to={`/projects/${project.id}`} variant="secondary">
            Назад к проекту
          </LinkButton>
          <LinkButton to="/projects" variant="ghost">
            Все проекты
          </LinkButton>
        </Stack>
      </Card>
    </div>
  );
}
