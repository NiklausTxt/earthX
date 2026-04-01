// src/services/birdService.ts

import type { Bird } from '../types/bird';

class BirdService {
  async loadLocalBirds(): Promise<Bird[]> {
    try {
      const response = await fetch('/data/birds.json');
      if (!response.ok) throw new Error('Failed to load bird data');
      return response.json();
    } catch (error) {
      console.error('BirdService.loadLocalBirds error:', error);
      throw error;
    }
  }
}

export const birdService = new BirdService();
