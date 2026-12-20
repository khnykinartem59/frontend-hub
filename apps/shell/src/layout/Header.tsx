import { Link } from 'react-router-dom';
import { Button, useTheme } from 'ui';

import { MenuIcon, MoonIcon, SunIcon } from '../components/Icons';

export interface HeaderProps {
  onOpenMenu: () => void;
}

export function Header({ onOpenMenu }: HeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <header className="shell-header">
      <div className="shell-header__inner">
        <Button
          aria-label="Открыть меню навигации"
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
          <span aria-hidden="true" className="shell-brand__mark">
            FH
          </span>
          <span className="shell-brand__text">
            <span className="shell-brand__name">Frontend Hub</span>
            <span className="shell-brand__caption">учебная платформа</span>
          </span>
        </Link>

        <div className="shell-header__actions">
          <Button
            aria-label={
              isDark ? 'Включить светлую тему' : 'Включить тёмную тему'
            }
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            size="sm"
            startIcon={isDark ? <SunIcon /> : <MoonIcon />}
            variant="secondary"
          >
            {isDark ? 'Светлая тема' : 'Тёмная тема'}
          </Button>
        </div>
      </div>
    </header>
  );
}
