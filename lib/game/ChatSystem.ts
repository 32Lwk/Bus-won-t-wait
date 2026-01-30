import { ChatMessage } from '@/types/chat';
import { Player } from '@/types/game';

export class ChatSystem {
  private messages: ChatMessage[] = [];

  /**
   * メッセージを追加
   */
  addMessage(
    playerId: string,
    playerName: string,
    content: string,
    isAI: boolean
  ): ChatMessage {
    const message: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      playerId,
      playerName,
      content,
      timestamp: new Date(),
      isAI,
    };

    this.messages.push(message);
    return message;
  }

  /**
   * 全メッセージを取得
   */
  getMessages(): ChatMessage[] {
    return [...this.messages];
  }

  /**
   * メッセージをクリア
   */
  clear(): void {
    this.messages = [];
  }

  /**
   * 特定のプレイヤーのメッセージを取得
   */
  getMessagesByPlayer(playerId: string): ChatMessage[] {
    return this.messages.filter((msg) => msg.playerId === playerId);
  }

  /**
   * 最新のN件のメッセージを取得
   */
  getRecentMessages(count: number = 10): ChatMessage[] {
    return this.messages.slice(-count);
  }
}

