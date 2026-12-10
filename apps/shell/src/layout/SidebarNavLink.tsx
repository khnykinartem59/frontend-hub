import { type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

export interface SidebarNavLinkProps {
  children: ReactNode;
  end?: boolean;
  icon?: ReactNode;
  onNavigate?: () => void;
  to: string;
}

export function SidebarNavLink({
  children,
  end,
  icon,
  onNavigate,
  to,
}: SidebarNavLinkProps) {
  return (
    <NavLink
      className={({ isActive }) =>
        ['fh-nav-item', isActive ? 'fh-nav-item--active' : null]
          .filter(Boolean)
          .join(' ')
      }
      end={end}
      onClick={onNavigate}
      to={to}
    >
      {icon && <span className="fh-nav-item__icon">{icon}</span>}
      <span>{children}</span>
    </NavLink>
  );
}
