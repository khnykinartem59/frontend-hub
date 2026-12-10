import {
  BookIcon,
  FolderIcon,
  HomeIcon,
  InfoIcon,
  UsersIcon,
} from '../components/Icons';

import type { ComponentType, SVGProps } from 'react';

export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItemConfig {
  end?: boolean;
  icon: NavIcon;
  label: string;
  to: string;
}

export interface NavGroupConfig {
  items: NavItemConfig[];
  label: string;
}

export const primaryNav: NavItemConfig[] = [
  { to: '/', label: 'Главная', icon: HomeIcon, end: true },
  { to: '/about', label: 'О проекте', icon: InfoIcon },
  { to: '/members', label: 'Участники', icon: UsersIcon },
  { to: '/projects', label: 'Проекты', icon: FolderIcon },
  { to: '/docs', label: 'Документация', icon: BookIcon },
];
