import { Modal, Text } from 'ui';

import { primaryNav } from './navigation';
import { SidebarNavLink } from './SidebarNavLink';

export interface MobileNavProps {
  onClose: () => void;
  open: boolean;
}

export function MobileNav({ onClose, open }: MobileNavProps) {
  return (
    <Modal onClose={onClose} open={open} title="Навигация">
      <nav aria-label="Мобильная навигация" className="mobile-nav">
        <ul className="shell-sidebar__list">
          {primaryNav.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.to}>
                <SidebarNavLink
                  end={item.end}
                  icon={<Icon />}
                  onNavigate={onClose}
                  to={item.to}
                >
                  {item.label}
                </SidebarNavLink>
              </li>
            );
          })}
        </ul>
        <Text size="xs" tone="muted">
          Frontend Hub · v1.0
        </Text>
      </nav>
    </Modal>
  );
}
