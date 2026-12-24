import {
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { ThemeContext, type Theme, type ThemeContextValue } from './useTheme';

export interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

const lightMode = '(prefers-color-scheme: light)';

function subscribe(notify: () => void) {
  const query = window.matchMedia(lightMode);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

function prefersLight() {
  return window.matchMedia(lightMode).matches;
}

function readTheme(key: string, fallback: Theme): Theme {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === 'light' || stored === 'dark' || stored === 'system')
      return stored;
  } catch {
    // В приватном режиме хранилище может быть недоступно.
  }
  return fallback;
}

export function ThemeProvider({
  children,
  defaultTheme = 'dark',
  storageKey = 'frontend-hub-theme',
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() =>
    readTheme(storageKey, defaultTheme),
  );
  const light = useSyncExternalStore(subscribe, prefersLight, () => false);
  const systemTheme = light ? 'light' : 'dark';
  const resolvedTheme = theme === 'system' ? systemTheme : theme;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      resolvedTheme,
      setTheme: (nextTheme) => {
        setThemeState(nextTheme);
        try {
          window.localStorage.setItem(storageKey, nextTheme);
        } catch {
          // Выбор сохранится до перезагрузки страницы.
        }
      },
      theme,
    }),
    [resolvedTheme, storageKey, theme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
