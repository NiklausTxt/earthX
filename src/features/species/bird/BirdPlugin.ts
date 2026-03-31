import { pluginRegistry } from '../PluginRegistry.ts';
import type { SpeciesPlugin } from '../PluginRegistry.ts';
import { BirdMarkersContainer } from './BirdMarkersContainer.tsx';

export function registerBirdPlugin(): void {
  const plugin: SpeciesPlugin = {
    id: 'bird',
    label: { zh: '鸟类', en: 'Birds' },
    icon: 'bird',
    render: BirdMarkersContainer,
  };

  pluginRegistry.register(plugin);
}
