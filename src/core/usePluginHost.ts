import { useContext } from 'react';
import type { ReactNode } from 'react';
import type { Scene, Camera } from 'three';
import { PluginHostContext } from './pluginHostContext.ts';

export interface GlobePlugin {
  id: string;
  /** React element(s) to render inside the plugin group */
  component: ReactNode;
  /** Optional lifecycle hook called when the plugin is added */
  onMount?: () => void;
  /** Optional lifecycle hook called when the plugin is removed */
  onUnmount?: () => void;
}

export interface PluginHostContextValue {
  registerPlugin: (plugin: GlobePlugin) => void;
  unregisterPlugin: (pluginId: string) => void;
  getScene: () => Scene | null;
  getCamera: () => Camera | null;
}

export function usePluginHost(): PluginHostContextValue {
  const ctx = useContext(PluginHostContext);
  if (!ctx) {
    throw new Error('usePluginHost must be used within a <PluginHost>');
  }
  return ctx;
}
