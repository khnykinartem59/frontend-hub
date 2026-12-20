import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';

export interface ModuleManifest {
  /** Уникальный идентификатор модуля и сегмент URL `/projects/:projectId/app`. */
  id: string;
  title: string;
  description: string;
  author: string;
  tech: string[];
  /** Маршруты относительно корневого URL модуля. */
  routes: RouteObject[];
  Component?: ComponentType;
}
