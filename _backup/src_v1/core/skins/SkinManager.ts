import * as THREE from 'three';
import type { SkinConfig, TextureConfig } from '../../types';

export class SkinManager {
  private textureLoader: THREE.TextureLoader;
  private loadedTextures: Map<string, THREE.Texture> = new Map();
  private currentSkin: SkinConfig | null = null;

  constructor() {
    this.textureLoader = new THREE.TextureLoader();
  }

  async loadSkin(skin: SkinConfig): Promise<Map<string, THREE.Texture>> {
    this.currentSkin = skin;
    const textures = await this.loadTextures(skin.textures);
    return textures;
  }

  private async loadTextures(config: TextureConfig): Promise<Map<string, THREE.Texture>> {
    const texturePromises: Promise<[string, THREE.Texture]>[] = [];

    const textureUrls: [string, string | undefined][] = [
      ['diffuse', config.diffuse],
      ['bump', config.bump],
      ['specular', config.specular],
      ['night', config.night],
      ['clouds', config.clouds],
    ];

    for (const [name, url] of textureUrls) {
      if (url) {
        texturePromises.push(this.loadTexture(name, url));
      }
    }

    const results = await Promise.all(texturePromises);
    
    for (const [name, texture] of results) {
      this.loadedTextures.set(name, texture);
    }

    return this.loadedTextures;
  }

  private loadTexture(name: string, url: string): Promise<[string, THREE.Texture]> {
    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        url,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          resolve([name, texture]);
        },
        undefined,
        (error) => {
          console.warn(`Failed to load texture ${name} from ${url}:`, error);
          reject(error);
        }
      );
    });
  }

  getTexture(name: string): THREE.Texture | undefined {
    return this.loadedTextures.get(name);
  }

  getCurrentSkin(): SkinConfig | null {
    return this.currentSkin;
  }

  dispose(): void {
    for (const texture of this.loadedTextures.values()) {
      texture.dispose();
    }
    this.loadedTextures.clear();
  }
}

export const skinManager = new SkinManager();
