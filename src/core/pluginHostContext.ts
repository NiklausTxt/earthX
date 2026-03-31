import { createContext } from 'react';
import type { PluginHostContextValue } from './usePluginHost.ts';

/**
 * Internal context for PluginHost.
 * Import from `./usePluginHost` for the public hook and types.
 */
export const PluginHostContext = createContext<PluginHostContextValue | null>(null);
