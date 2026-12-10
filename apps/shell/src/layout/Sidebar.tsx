import { Text } from 'ui';

import { primaryNav } from './navigation';
import { SidebarNavLink } from './SidebarNavLink';

export function Sidebar() {
  return (
    <aside className="shell-sidebar">
      <nav aria-label="Основная навигация" className="shell-sidebar__nav">
        <Text
          as="span"
          className="shell-sidebar__label"
          size="xs"
          tone="muted"
          weight="semibold"
        >
          Платформа
        </Text>
        <ul className="shell-sidebar__list">
          {primaryNav.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.to}>
                <SidebarNavLink
                  end={item.end}
                  icon={<Icon />}
                  to={item.to}
                >
                  {item.label}
                </SidebarNavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="shell-sidebar__footer">
        <Text size="xs" tone="muted">
          Frontend Hub · v1.0
        </Text>
      </div>
    </aside>
  );
}
