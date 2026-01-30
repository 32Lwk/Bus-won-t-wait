import { GameStateManager } from './GameState';
import { MapSplitter } from './MapSplitter';
import { MapData, MapPiece } from '@/types/map';
import { Player } from '@/types/game';
import { AIPersonality } from '@/types/ai';

export class GameEngine {
  private stateManager: GameStateManager | null = null;

  /**
   * ゲームを初期化
   */
  initializeGame(
    mapData: MapData,
    playerNames: string[] = ['あなた', 'AI1', 'AI2', 'AI3', 'AI4'],
    aiPersonalities: AIPersonality[] = []
  ): GameStateManager {
    // マップを分割
    const hands = MapSplitter.splitMap(mapData, playerNames.length, 4);

    // プレイヤーを作成
    const players: Player[] = playerNames.map((name, index) => {
      const isAI = index > 0;
      const personality = isAI && aiPersonalities[index - 1] 
        ? aiPersonalities[index - 1] 
        : undefined;

      return {
        id: `player-${index}`,
        name,
        hand: hands[index],
        isAI,
        personality,
      };
    });

    // ゲーム状態を初期化
    this.stateManager = new GameStateManager(mapData, players);
    return this.stateManager;
  }

  /**
   * ゲーム状態マネージャーを取得
   */
  getStateManager(): GameStateManager | null {
    return this.stateManager;
  }

  /**
   * ゲームをリセット
   */
  reset(): void {
    this.stateManager = null;
  }
}

