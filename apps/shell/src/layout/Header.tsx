import { Link } from 'react-router-dom';
import { Button, useTheme } from 'ui';

import { MenuIcon, MoonIcon, SunIcon } from '../components/Icons';

import { ProjectSearch } from './ProjectSearch';

export interface HeaderProps {
  onOpenMenu: () => void;
}

export function Header({ onOpenMenu }: HeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const nextTheme = isDark ? 'Светлая тема' : 'Тёмная тема';

  return (
    <header className="shell-header">
      <div className="shell-header__inner">
        <Button
          aria-label="Меню навигации"
          aria-haspopup="dialog"
          className="shell-header__menu"
          onClick={onOpenMenu}
          size="sm"
          startIcon={<MenuIcon />}
          variant="ghost"
        >
          Меню
        </Button>

        <Link
          aria-label="Frontend Hub — на главную"
          className="shell-brand"
          to="/"
        >
          <img alt="" width="38" height="38" src="/favicon.svg" />
          <span className="shell-brand__name">Frontend Hub</span>
        </Link>

        <ProjectSearch />
        <div className="shell-header__actions">
          <Button
            aria-label={nextTheme}
            title={nextTheme}
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            size="sm"
            startIcon={isDark ? <SunIcon /> : <MoonIcon />}
            variant="secondary"
          >
            {nextTheme}
          </Button>
        </div>
      </div>
    </header>
  );
}
