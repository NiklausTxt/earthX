import {
  createContext,
  useContext,
  useRef,
  useCallback,
  useState,
  type ReactNode,
} from 'react';
import type { Scene, Camera } from 'three';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GlobePlugin {
  id: string;
  /** React element(s) to render inside the plugin group */
  component: ReactNode;
  /** Optional lifecycle hook called when the plugin is added */
  onMount?: () => void;
  /** Optional lifecycle hook called when the plugin is removed */
  onUnmount?: () => void;
}

interface PluginHostContextValue {
  registerPlugin: (plugin: GlobePlugin) => void;
  unregisterPlugin: (pluginId: string) => void;
  getScene: () => Scene | null;
  getCamera: () => Camera | null;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const PluginHostContext = createContext<PluginHostContextValue | null>(null);

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function usePluginHost(): PluginHostContextValue {
  const ctx = useContext(PluginHostContext);
  if (!ctx) {
    throw new Error('usePluginHost must be used within a <PluginHost>');
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface PluginHostProps {
  children?: ReactNode;
}

/**
 * React context host for species/feature plugins.
 *
 * Plugins register React components that are rendered inside a
 * Three.js <group> so they become part of the 3D scene.
 */
export function PluginHost({ children }: PluginHostProps) {
  const pluginsRef = useRef<Map<string, GlobePlugin>>(new Map());
  const [pluginEntries, setPluginEntries] = useState<
    Array<{ id: string; component: ReactNode }>
  >([]);

  const sceneRef = useRef<Scene | null>(null);
  const cameraRef = useRef<Camera | null>(null);

  const registerPlugin = useCallback((plugin: GlobePlugin) => {
    pluginsRef.current.set(plugin.id, plugin);
    plugin.onMount?.();

    // Trigger re-render with updated entries
    setPluginEntries(
      Array.from(pluginsRef.current.entries()).map(([id, p]) => ({
        id,
        component: p.component,
      })),
    );
  }, []);

  const unregisterPlugin = useCallback((pluginId: string) => {
    const plugin = pluginsRef.current.get(pluginId);
    if (plugin) {
      plugin.onUnmount?.();
      pluginsRef.current.delete(pluginId);

      setPluginEntries(
        Array.from(pluginsRef.current.entries()).map(([id, p]) => ({
          id,
          component: p.component,
        })),
      );
    }
  }, []);

  const getScene = useCallback(() => sceneRef.current, []);
  const getCamera = useCallback(() => cameraRef.current, []);

  const contextValue: PluginHostContextValue = {
    registerPlugin,
    unregisterPlugin,
    getScene,
    getCamera,
  };

  return (
    <PluginHostContext.Provider value={contextValue}>
      <group>
        {pluginEntries.map((entry) => (
          <group key={entry.id}>{entry.component}</group>
        ))}
        {children}
      </group>
    </PluginHostContext.Provider>
  );
}
