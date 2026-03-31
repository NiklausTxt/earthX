import { useContext } from 'react';
import { ThemeContext } from './ThemeProvider.tsx';
import type { Theme } from '../foundation/types/index.ts';

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (id: string) => void;
  isTransitioning: boolean;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
