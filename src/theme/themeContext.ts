import { createContext } from 'react';
import type { ThemeContextValue } from './useTheme.ts';

export const ThemeContext = createContext<ThemeContextValue | null>(null);
