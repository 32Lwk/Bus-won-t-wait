import { MapData } from '@/types/map';

const STORAGE_KEY = 'bus-wont-wait-maps';
const STORAGE_VERSION = '1.0.0';

export class MapStorage {
  private static getStorageKey(): string {
    return `${STORAGE_KEY}-${STORAGE_VERSION}`;
  }

  static getAllMaps(): MapData[] {
    if (typeof window === 'undefined') {
      return [];
    }

    try {
      const stored = localStorage.getItem(this.getStorageKey());
      if (!stored) {
        return [];
      }
      return JSON.parse(stored) as MapData[];
    } catch (error) {
      console.error('Failed to load maps from storage:', error);
      return [];
    }
  }

  static getMap(id: string): MapData | null {
    const maps = this.getAllMaps();
    return maps.find((map) => map.id === id) || null;
  }

  static saveMap(map: MapData): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const maps = this.getAllMaps();
      const existingIndex = maps.findIndex((m) => m.id === map.id);
      
      if (existingIndex >= 0) {
        maps[existingIndex] = map;
      } else {
        maps.push(map);
      }

      localStorage.setItem(this.getStorageKey(), JSON.stringify(maps));
    } catch (error) {
      console.error('Failed to save map to storage:', error);
      throw new Error('マップの保存に失敗しました');
    }
  }

  static deleteMap(id: string): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    try {
      const maps = this.getAllMaps();
      const filtered = maps.filter((map) => map.id !== id);
      
      if (filtered.length === maps.length) {
        return false; // マップが見つからなかった
      }

      localStorage.setItem(this.getStorageKey(), JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Failed to delete map from storage:', error);
      return false;
    }
  }

  static clearAll(): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      localStorage.removeItem(this.getStorageKey());
    } catch (error) {
      console.error('Failed to clear maps from storage:', error);
    }
  }

  static exportMap(map: MapData): string {
    return JSON.stringify(map, null, 2);
  }

  static importMap(jsonString: string): MapData {
    try {
      const map = JSON.parse(jsonString) as MapData;
      
      // バリデーション
      if (!map.id || !map.name || !map.pieces) {
        throw new Error('無効なマップデータです');
      }

      return map;
    } catch (error) {
      console.error('Failed to import map:', error);
      throw new Error('マップのインポートに失敗しました');
    }
  }
}

