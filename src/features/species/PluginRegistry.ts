import type { ComponentType } from 'react';
import type { ZoomLevel } from '../../foundation/types/index.ts';

export interface SpeciesPlugin {
  id: string;
  label: { zh: string; en: string };
  icon: string;
  render: ComponentType;
  onZoomChange?: (level: ZoomLevel) => void;
}

class PluginRegistryClass {
  private plugins = new Map<string, SpeciesPlugin>();

  register(plugin: SpeciesPlugin): void {
    this.plugins.set(plugin.id, plugin);
  }

  unregister(id: string): void {
    this.plugins.delete(id);
  }

  getPlugin(id: string): SpeciesPlugin | undefined {
    return this.plugins.get(id);
  }

  getAllPlugins(): SpeciesPlugin[] {
    return [...this.plugins.values()];
  }
}

export const pluginRegistry = new PluginRegistryClass();
