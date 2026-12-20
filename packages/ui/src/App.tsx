import { useState, type ReactNode } from 'react';

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Container,
  Divider,
  Heading,
  Input,
  Modal,
  NavItem,
  Segment,
  SegmentedControl,
  Select,
  Spinner,
  Stack,
  Text,
  useTheme,
} from './index';

const colors = [
  ['Canvas', 'var(--fh-color-bg-canvas)'],
  ['Surface', 'var(--fh-color-bg-surface)'],
  ['Accent', 'var(--fh-color-accent-500)'],
  ['Peach', 'var(--fh-color-peach)'],
  ['Success', 'var(--fh-color-success)'],
  ['Danger', 'var(--fh-color-danger)'],
];

const projectOptions = [
  { label: 'Portfolio', value: 'portfolio' },
  { label: 'FinWise', value: 'finwise' },
  { label: 'Quiz Platform', value: 'quiz' },
  { label: 'Task Manager', value: 'tasks' },
];

function DemoSection({
  children,
  description,
  title,
}: {
  children: ReactNode;
  description: string;
  title: string;
}) {
  return (
    <section className="showcase-section">
      <div className="showcase-section__intro">
        <Heading level={2} size="h2">
          {title}
        </Heading>
        <Text size="sm" tone="muted">
          {description}
        </Text>
      </div>
      {children}
    </section>
  );
}

function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [accepted, setAccepted] = useState(true);
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <main className="showcase">
      <Container>
        <header className="showcase-hero">
          <div>
            <Badge tone="accent">Frontend Hub · UI Kit 1.0</Badge>
            <Heading className="showcase-hero__title" level={1} size="display">
              Тёмная система с мягким сиянием
            </Heading>
            <Text className="showcase-hero__copy" size="lg" tone="secondary">
              Общие токены и React-компоненты для Shell и четырёх проектных
              модулей.
            </Text>
          </div>
          <Button
            onClick={() =>
              setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
            }
            variant="secondary"
          >
            {resolvedTheme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          </Button>
        </header>

        <nav aria-label="Разделы UI Kit" className="showcase-nav">
          <NavItem active href="#foundation">
            Основа
          </NavItem>
          <NavItem href="#actions">Действия</NavItem>
          <NavItem href="#forms">Формы</NavItem>
          <NavItem href="#surfaces">Поверхности</NavItem>
        </nav>

        <div className="showcase-content">
          <div id="foundation">
            <DemoSection
              description="Семантические переменные темы — единственный источник цветов, размеров, теней и скруглений."
              title="Основа"
            >
              <div className="token-grid">
                {colors.map(([name, value]) => (
                  <Card key={name} padding="sm">
                    <div
                      className="token-swatch"
                      style={{ background: value }}
                    />
                    <Text size="sm" weight="semibold">
                      {name}
                    </Text>
                    <Text size="xs" tone="muted">
                      {value}
                    </Text>
                  </Card>
                ))}
              </div>
              <Card className="type-specimen" padding="lg" variant="accent">
                <Heading level={3} size="display">
                  Frontend Hub
                </Heading>
                <Heading level={4} size="h1">
                  Лучшие студенческие проекты
                </Heading>
                <Text size="lg" tone="secondary">
                  Выразительные заголовки, спокойный основной текст и ясная
                  иерархия.
                </Text>
                <Text size="sm" tone="muted">
                  Inter / system sans · 12–64 px · line-height 1.12–1.55
                </Text>
              </Card>
            </DemoSection>
          </div>

          <Divider />

          <div id="actions">
            <DemoSection
              description="Все варианты имеют hover, active, focus, disabled и loading-состояния."
              title="Кнопки и статусы"
            >
              <Card padding="lg">
                <Stack direction="row" gap="sm" wrap>
                  <Button>Открыть проект</Button>
                  <Button variant="secondary">Документация</Button>
                  <Button variant="ghost">Отмена</Button>
                  <Button variant="danger">Удалить</Button>
                  <Button disabled>Недоступно</Button>
                  <Button loading>Сохраняем</Button>
                </Stack>
                <Divider className="showcase-divider" />
                <Stack direction="row" gap="sm" wrap>
                  <Badge tone="accent">React</Badge>
                  <Badge dot tone="success">
                    Онлайн
                  </Badge>
                  <Badge dot tone="warning">
                    В разработке
                  </Badge>
                  <Badge dot tone="danger">
                    Ошибка
                  </Badge>
                  <Spinner label="Загружаем проекты" />
                </Stack>
              </Card>
            </DemoSection>
          </div>

          <Divider />

          <div id="forms">
            <DemoSection
              description="Подписи, подсказки и ошибки уже связаны с полями для скринридеров."
              title="Формы"
            >
              <Card className="form-grid" padding="lg">
                <Input
                  hint="Поиск работает по названию и технологиям"
                  label="Поиск"
                  placeholder="Название проекта"
                />
                <Select
                  defaultValue=""
                  label="Проект"
                  options={projectOptions}
                  placeholder="Выберите проект"
                />
                <Input
                  defaultValue="frontend-hub"
                  error="Такое имя уже занято"
                  label="Slug проекта"
                />
                <Checkbox
                  checked={accepted}
                  description="Разрешить модулям использовать общие токены"
                  label="Подключить дизайн-систему"
                  onChange={(event) => setAccepted(event.target.checked)}
                />
              </Card>
            </DemoSection>
          </div>

          <Divider />

          <div id="surfaces">
            <DemoSection
              description="Карточки и навигация повторяют стеклянные поверхности и мягкие контуры референса."
              title="Карточки и навигация"
            >
              <SegmentedControl label="Статус проекта">
                {[
                  ['all', 'Все проекты'],
                  ['progress', 'В разработке'],
                  ['done', 'Завершённые'],
                  ['archive', 'Архив'],
                ].map(([value, label]) => (
                  <Segment
                    active={activeFilter === value}
                    key={value}
                    onClick={() => setActiveFilter(value)}
                  >
                    {label}
                  </Segment>
                ))}
              </SegmentedControl>
              <div className="project-grid">
                <Card interactive padding="lg" variant="accent">
                  <CardHeader>
                    <Badge tone="accent">UI / UX</Badge>
                    <Badge dot tone="success">
                      Готово
                    </Badge>
                  </CardHeader>
                  <CardBody>
                    <Heading level={3} size="h2">
                      Portfolio
                    </Heading>
                    <Text size="sm" tone="secondary">
                      Персональная страница разработчика с портфолио, навыками и
                      контактами.
                    </Text>
                    <Stack direction="row" gap="sm" wrap>
                      <Badge>React</Badge>
                      <Badge>TypeScript</Badge>
                      <Badge>Vite</Badge>
                    </Stack>
                  </CardBody>
                  <CardFooter>
                    <Button fullWidth>Открыть проект</Button>
                  </CardFooter>
                </Card>
                <Card interactive padding="lg">
                  <CardHeader>
                    <Badge tone="warning">В разработке</Badge>
                  </CardHeader>
                  <CardBody>
                    <Heading level={3} size="h2">
                      FinWise
                    </Heading>
                    <Text size="sm" tone="secondary">
                      Умный трекер финансов с аналитикой и планированием.
                    </Text>
                  </CardBody>
                  <CardFooter>
                    <Button
                      fullWidth
                      variant="secondary"
                      onClick={() => setModalOpen(true)}
                    >
                      Быстрый просмотр
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            </DemoSection>
          </div>
        </div>

        <footer className="showcase-footer">
          <Text size="sm" tone="muted">
            Frontend Hub UI · доступно всем workspace-модулям
          </Text>
        </footer>
      </Container>

      <Modal
        description="Пример диалога с нативным фокусом, Escape и закрытием по фону."
        footer={
          <>
            <Button onClick={() => setModalOpen(false)} variant="ghost">
              Отмена
            </Button>
            <Button onClick={() => setModalOpen(false)}>Продолжить</Button>
          </>
        }
        onClose={() => setModalOpen(false)}
        open={modalOpen}
        title="Подключить проект"
      >
        <Stack gap="md">
          <Input label="Название" placeholder="Новый проект" />
          <Select
            defaultValue="finwise"
            label="Шаблон"
            options={projectOptions}
          />
        </Stack>
      </Modal>
    </main>
  );
}

export default App;
