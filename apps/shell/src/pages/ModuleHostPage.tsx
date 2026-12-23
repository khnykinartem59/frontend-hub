import { lazy } from 'react';
import {
  Outlet,
  useParams,
  useRoutes,
  type RouteObject,
} from 'react-router-dom';

import { LinkButton } from '../components/LinkButton';

import NotFoundPage from './NotFoundPage';

import type { ModuleManifest } from 'app-contract';

function createModuleEntry(
  projectId: string,
  load: () => Promise<{ manifest: ModuleManifest }>,
) {
  const ProjectModule = lazy(async () => {
    const { manifest } = await load();

    if (manifest.id !== projectId) {
      throw new Error(
        `Ожидался модуль «${projectId}», получен манифест «${manifest.id}».`,
      );
    }

    const routes: RouteObject[] = [
      {
        element: (
          <section aria-label={manifest.title} className="page module-host">
            <div>
              <LinkButton
                to={`/projects/${projectId}`}
                variant="ghost"
                size="sm"
              >
                ← Страница проекта
              </LinkButton>
            </div>
            <Outlet />
          </section>
        ),
        children: manifest.routes,
      },
      { path: '*', element: <NotFoundPage /> },
    ];

    return {
      default: function ProjectModuleRoutes() {
        return useRoutes(routes);
      },
    };
  });

  return [projectId, <ProjectModule key={projectId} />] as const;
}

const projectModules = new Map([
  createModuleEntry('finwise', () => import('finwise')),
  createModuleEntry('portfolio', () => import('portfolio')),
  createModuleEntry('quiz-platform', () => import('quiz-platform')),
  createModuleEntry('task-manager', () => import('task-manager')),
]);

export default function ModuleHostPage() {
  const { projectId } = useParams();

  return projectModules.get(projectId ?? '') ?? <NotFoundPage />;
}
