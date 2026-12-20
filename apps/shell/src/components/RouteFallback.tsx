import { Spinner, Text } from 'ui';

export function RouteFallback() {
  return (
    <div className="route-fallback" role="status">
      <Spinner label="Загрузка раздела" size="lg" />
      <Text size="sm" tone="muted">
        Загружаем раздел…
      </Text>
    </div>
  );
}
