import { MapData, MapPiece } from '@/types/map';

export class MapGenerator {
  /**
   * ランダムなマップを生成
   */
  static generateRandomMap(
    name: string,
    difficulty: 'easy' | 'medium' | 'hard',
    width: number = 800,
    height: number = 600
  ): MapData {
    const pieceCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;
    const pieces: MapPiece[] = [];

    for (let i = 0; i < pieceCount; i++) {
      const x = Math.random() * (width - 100);
      const y = Math.random() * (height - 100);
      const size = 50 + Math.random() * 50;

      // シンプルな矩形パスを生成
      const path = `M ${x} ${y} L ${x + size} ${y} L ${x + size} ${y + size} L ${x} ${y + size} Z`;

      pieces.push({
        id: `piece-${i}`,
        data: path,
        position: { x, y },
      });
    }

    return {
      id: `map-${Date.now()}`,
      name,
      difficulty,
      size: { width, height },
      pieces,
      metadata: {
        createdAt: new Date().toISOString(),
        author: 'system',
      },
    };
  }
}

