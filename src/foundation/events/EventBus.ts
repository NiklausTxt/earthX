import type { GeoPosition, ZoomLevel, Species, ApiError } from '../types';

export interface EventBusMap {
  'marker:click': { markerId: string; speciesId?: string; position: GeoPosition };
  'camera:flyComplete': { position: GeoPosition; zoomLevel: ZoomLevel };
  'theme:change': { themeId: string };
  'species:select': { species: Species | null };
  'error:occurred': { error: ApiError };
}

type EventHandler<T> = (data: T) => void;

class EventBus {
  private handlers = new Map<string, Set<EventHandler<unknown>>>();

  on<K extends keyof EventBusMap>(event: K, handler: EventHandler<EventBusMap[K]>): void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler as EventHandler<unknown>);
  }

  off<K extends keyof EventBusMap>(event: K, handler: EventHandler<EventBusMap[K]>): void {
    this.handlers.get(event)?.delete(handler as EventHandler<unknown>);
  }

  emit<K extends keyof EventBusMap>(event: K, data: EventBusMap[K]): void {
    this.handlers.get(event)?.forEach((handler) => {
      try {
        handler(data);
      } catch (err) {
        console.error(`[EventBus] Error in handler for "${String(event)}":`, err);
      }
    });
  }

  clear(): void {
    this.handlers.clear();
  }
}

export const eventBus = new EventBus();

export { EventBus };
