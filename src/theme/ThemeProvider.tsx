import { useCallback, useEffect, useRef, useMemo, type ReactNode } from 'react';
import { useThemeStore } from '../foundation/store/themeStore.ts';
import type { Theme } from '../foundation/types/index.ts';
import type { ThemeContextValue } from './useTheme.ts';
import { ThemeContext } from './themeContext.ts';

interface ThemeProviderProps {
  children: ReactNode;
  themes: Record<string, Theme>;
}

function applyCssVariables(theme: Theme): void {
  const root = document.documentElement.style;
  const { colors, fonts, radius, spacing } = theme.tokens;

  root.setProperty('--color-background', colors.background);
  root.setProperty('--color-surface', colors.surface);
  root.setProperty('--color-primary', colors.primary);
  root.setProperty('--color-text', colors.text);
  root.setProperty('--color-accent', colors.accent);
  root.setProperty('--font-heading', fonts.heading);
  root.setProperty('--font-body', fonts.body);
  root.setProperty('--radius-card', `${radius.card}px`);
  root.setProperty('--radius-button', `${radius.button}px`);
  root.setProperty('--spacing-xs', `${spacing.xs}px`);
  root.setProperty('--spacing-sm', `${spacing.sm}px`);
  root.setProperty('--spacing-md', `${spacing.md}px`);
  root.setProperty('--spacing-lg', `${spacing.lg}px`);
}

export function ThemeProvider({ children, themes }: ThemeProviderProps) {
  const currentThemeId = useThemeStore((s) => s.currentThemeId);
  const setThemeId = useThemeStore((s) => s.setTheme);
  const setTransitioning = useThemeStore((s) => s.setTransitioning);
  const isTransitioning = useThemeStore((s) => s.isTransitioning);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevThemeIdRef = useRef(currentThemeId);

  const theme = useMemo(() => themes[currentThemeId] ?? themes[Object.keys(themes)[0]], [themes, currentThemeId]);

  // Apply CSS variables when theme changes
  useEffect(() => {
    if (prevThemeIdRef.current !== currentThemeId) {
      setTransitioning(true);
      applyCssVariables(theme);

      if (transitionTimer.current) clearTimeout(transitionTimer.current);
      transitionTimer.current = setTimeout(() => {
        setTransitioning(false);
        transitionTimer.current = null;
      }, 300);

      prevThemeIdRef.current = currentThemeId;
    } else {
      // Apply on initial mount
      applyCssVariables(theme);
    }
  }, [currentThemeId, theme, setTransitioning]);

  const setTheme = useCallback(
    (id: string) => {
      if (themes[id]) {
        setThemeId(id);
      } else {
        console.warn(`[ThemeProvider] Theme "${id}" not found in provided themes.`);
      }
    },
    [themes, setThemeId],
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
    };
  }, []);

  const contextValue: ThemeContextValue = { theme, setTheme, isTransitioning };

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}
