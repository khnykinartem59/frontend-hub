import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';

export interface ModuleManifest {
  id: string;
  title: string;
  description: string;
  author: string;
  tech: string[];
  routes: RouteObject[];
  Component?: ComponentType;
}
