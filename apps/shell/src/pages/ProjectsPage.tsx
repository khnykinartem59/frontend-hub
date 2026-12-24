import { useMemo, useState } from 'react';
import { Badge, Button, Segment, SegmentedControl } from 'ui';

import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { ProjectCard } from '../components/ProjectCard';
import { projects, projectTech } from '../data/projects';

const allFilter = 'all';

export default function ProjectsPage() {
  const [activeFilter, setActiveFilter] = useState<string>(allFilter);

  const filteredProjects = useMemo(
    () =>
      activeFilter === allFilter
        ? projects
        : projects.filter((project) => project.tech.includes(activeFilter)),
    [activeFilter],
  );

  return (
    <div className="page">
      <PageHeader
        actions={
          <Badge tone="accent" role="status" aria-atomic="true">
            {filteredProjects.length} из {projects.length}
          </Badge>
        }
        description="Выберите технологию, чтобы найти проекты, в которых её используют."
        eyebrow="Каталог"
        title="Проекты"
      />

      <div className="filter-row">
        <SegmentedControl label="Фильтр проектов по технологии">
          <Segment
            active={activeFilter === allFilter}
            onClick={() => setActiveFilter(allFilter)}
          >
            Все
          </Segment>
          {projectTech.map((tech) => (
            <Segment
              active={activeFilter === tech}
              key={tech}
              onClick={() => setActiveFilter(tech)}
            >
              {tech}
            </Segment>
          ))}
        </SegmentedControl>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState
          action={
            <Button
              onClick={() => setActiveFilter(allFilter)}
              variant="secondary"
            >
              Сбросить фильтр
            </Button>
          }
          description="По выбранной технологии пока нет проектов. Попробуйте другой фильтр."
          title="Ничего не найдено"
        />
      ) : (
        <div className="project-grid">
          {filteredProjects.map((project) => (
            <ProjectCard level={2} key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
