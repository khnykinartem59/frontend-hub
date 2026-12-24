import finwise from '../assets/finwise.svg';
import calendarCover from '../assets/portfolio.svg';
import tasks from '../assets/tasks.svg';

import type { Project } from '../data/projects';

const illustrations: Partial<Record<string, string>> = {
  calendar: calendarCover,
  finwise,
  'task-manager': tasks,
};

export function ProjectCover({ project }: { project: Project }) {
  const image = project.cover ?? illustrations[project.id];
  return (
    <div className="project-card__cover" aria-hidden="true">
      {image ? (
        <img alt="" loading="lazy" src={image} />
      ) : (
        <span>{project.monogram}</span>
      )}
    </div>
  );
}
