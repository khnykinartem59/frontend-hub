import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button, Card, Heading, Text } from 'ui';

export interface AppErrorBoundaryProps {
  children: ReactNode;
}

export interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Ошибка в разделе платформы:', error, info);
  }

  handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Card
          aria-live="assertive"
          className="error-state"
          role="alert"
          variant="accent"
        >
          <Heading level={2} size="h2">
            Раздел временно недоступен
          </Heading>
          <Text tone="secondary">
            Что-то пошло не так при отображении этого модуля. Остальная платформа
            продолжает работать — попробуйте открыть раздел ещё раз.
          </Text>
          <div>
            <Button onClick={this.handleReset} variant="primary">
              Повторить
            </Button>
          </div>
        </Card>
      );
    }

    return this.props.children;
  }
}
