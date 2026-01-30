import { GameState, Player } from '@/types/game';
import { MapData, MapPiece } from '@/types/map';
import { ChatMessage } from '@/types/chat';
import { UserMapData } from '@/types/map';
import { ValidationResult } from '@/types/validation';

export class GameStateManager {
  private state: GameState;

  constructor(mapData: MapData, players: Player[]) {
    this.state = {
      mapId: mapData.id,
      players,
      chatMessages: [],
      userMap: null,
      validationResult: null,
      isComplete: false,
    };
  }

  getState(): GameState {
    return { ...this.state };
  }

  addChatMessage(message: ChatMessage): void {
    this.state.chatMessages.push(message);
  }

  getChatMessages(): ChatMessage[] {
    return [...this.state.chatMessages];
  }

  setUserMap(userMap: UserMapData): void {
    this.state.userMap = userMap;
  }

  getUserMap(): UserMapData | null {
    return this.state.userMap;
  }

  setValidationResult(result: ValidationResult): void {
    this.state.validationResult = result;
    
    // 点数が一定以上（例: 80%）で完了とみなす
    if (result.score >= 80) {
      this.state.isComplete = true;
    }
  }

  getValidationResult(): ValidationResult | null {
    return this.state.validationResult;
  }

  isGameComplete(): boolean {
    return this.state.isComplete;
  }

  getPlayer(playerId: string): Player | undefined {
    return this.state.players.find((p) => p.id === playerId);
  }

  getAIPlayers(): Player[] {
    return this.state.players.filter((p) => p.isAI);
  }

  getUserPlayer(): Player | undefined {
    return this.state.players.find((p) => !p.isAI);
  }

  updatePlayerHand(playerId: string, hand: MapPiece[]): void {
    const player = this.getPlayer(playerId);
    if (player) {
      player.hand = hand;
    }
  }
}

