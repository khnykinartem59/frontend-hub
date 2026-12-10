import { Link } from 'react-router-dom';
import { Divider, Text } from 'ui';

const footerLinks = [
  { to: '/about', label: 'О проекте' },
  { to: '/members', label: 'Участники' },
  { to: '/projects', label: 'Проекты' },
  { to: '/docs', label: 'Документация' },
];

export function Footer() {
  return (
    <footer className="shell-footer">
      <Divider />
      <div className="shell-footer__inner">
        <div className="shell-footer__brand">
          <Text size="sm" weight="semibold">
            Frontend Hub
          </Text>
          <Text size="xs" tone="muted">
            Единая платформа с четырьмя учебными frontend-проектами.
          </Text>
        </div>

        <nav aria-label="Ссылки в подвале" className="shell-footer__links">
          {footerLinks.map((link) => (
            <Link key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
        </nav>

        <Text size="xs" tone="muted">
          © 2026 Frontend Hub
        </Text>
      </div>
    </footer>
  );
}
