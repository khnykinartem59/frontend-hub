import { Badge, Card, Heading, Stack, Text } from 'ui';

import { LinkButton } from '../components/LinkButton';

export default function NotFoundPage() {
  return (
    <div className="page">
      <Card className="not-found" padding="lg" variant="accent">
        <Badge tone="danger">Ошибка 404</Badge>
        <Heading level={1} size="display">
          Страница не найдена
        </Heading>
        <Text tone="secondary">
          Такого адреса не существует. Проверьте ссылку или вернитесь к каталогу
          проектов — остальная платформа продолжает работать.
        </Text>
        <Stack direction="row" gap="md" wrap>
          <LinkButton to="/">На главную</LinkButton>
          <LinkButton to="/projects" variant="secondary">
            К проектам
          </LinkButton>
        </Stack>
      </Card>
    </div>
  );
}
