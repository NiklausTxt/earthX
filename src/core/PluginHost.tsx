import { useRef, useCallback, useState, type ReactNode } from 'react';
import type { Scene, Camera } from 'three';
import { PluginHostContext } from './pluginHostContext.ts';
import type { GlobePlugin } from './usePluginHost.ts';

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

  const contextValue = {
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
