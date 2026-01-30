import { MapData, MapPiece } from '@/types/map';

export class MapSplitter {
  /**
   * マップをランダムに分割して、各プレイヤーに配布する
   * @param mapData 元のマップデータ
   * @param playerCount プレイヤー数（デフォルト5人）
   * @param piecesPerPlayer 各プレイヤーの手札数（デフォルト4枚）
   */
  static splitMap(
    mapData: MapData,
    playerCount: number = 5,
    piecesPerPlayer: number = 4
  ): MapPiece[][] {
    const allPieces = [...mapData.pieces];
    const totalPiecesNeeded = playerCount * piecesPerPlayer;

    // 必要なピース数が足りない場合は、ピースを複製または調整
    let piecesToDistribute: MapPiece[] = [];
    
    if (allPieces.length >= totalPiecesNeeded) {
      // ランダムに選択
      piecesToDistribute = this.shuffleArray([...allPieces]).slice(0, totalPiecesNeeded);
    } else {
      // ピースが足りない場合は、既存のピースを複製して調整
      piecesToDistribute = [...allPieces];
      while (piecesToDistribute.length < totalPiecesNeeded) {
        const randomPiece = allPieces[Math.floor(Math.random() * allPieces.length)];
        const clonedPiece: MapPiece = {
          ...randomPiece,
          id: `${randomPiece.id}-copy-${piecesToDistribute.length}`,
        };
        piecesToDistribute.push(clonedPiece);
      }
      piecesToDistribute = this.shuffleArray(piecesToDistribute).slice(0, totalPiecesNeeded);
    }

    // 各プレイヤーに配布
    const hands: MapPiece[][] = [];
    for (let i = 0; i < playerCount; i++) {
      const startIndex = i * piecesPerPlayer;
      const endIndex = startIndex + piecesPerPlayer;
      hands.push(piecesToDistribute.slice(startIndex, endIndex));
    }

    return hands;
  }

  /**
   * 配列をシャッフル（Fisher-Yatesアルゴリズム）
   */
  private static shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

