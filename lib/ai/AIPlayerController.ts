import { ChatGPTClient } from './ChatGPTClient';
import { GameStateManager } from '@/lib/game/GameState';
import { ChatMessage } from '@/types/chat';
import { Player } from '@/types/game';
import { AIPersonality } from '@/types/ai';

export class AIPlayerController {
  private chatGPTClient: ChatGPTClient;
  private stateManager: GameStateManager;
  private aiResponseInterval: NodeJS.Timeout | null = null;
  private minInterval: number = 5000; // 最小間隔（ミリ秒）
  private maxInterval: number = 15000; // 最大間隔（ミリ秒）

  constructor(stateManager: GameStateManager, apiKey?: string) {
    this.chatGPTClient = new ChatGPTClient(apiKey);
    this.stateManager = stateManager;
  }

  /**
   * AIプレイヤーがランダムタイミングで情報を共有する処理を開始
   */
  startRandomSharing(): void {
    this.stopRandomSharing();
    
    const scheduleNext = () => {
      const interval = this.getRandomInterval();
      this.aiResponseInterval = setTimeout(() => {
        this.shareRandomInfo();
        scheduleNext();
      }, interval);
    };

    scheduleNext();
  }

  /**
   * ランダムタイミングでの情報共有を停止
   */
  stopRandomSharing(): void {
    if (this.aiResponseInterval) {
      clearTimeout(this.aiResponseInterval);
      this.aiResponseInterval = null;
    }
  }

  /**
   * ランダムな間隔を取得
   */
  private getRandomInterval(): number {
    return Math.floor(Math.random() * (this.maxInterval - this.minInterval + 1)) + this.minInterval;
  }

  /**
   * ランダムにAIプレイヤーが情報を共有
   */
  private async shareRandomInfo(): Promise<void> {
    const aiPlayers = this.stateManager.getAIPlayers();
    if (aiPlayers.length === 0) {
      return;
    }

    // ランダムに1人のAIプレイヤーを選択
    const randomPlayer = aiPlayers[Math.floor(Math.random() * aiPlayers.length)];
    await this.generateAIMessage(randomPlayer);
  }

  /**
   * AIプレイヤーのメッセージを生成
   */
  async generateAIMessage(player: Player): Promise<ChatMessage | null> {
    if (!player.isAI || !player.personality) {
      return null;
    }

    // 手札の情報をテキスト化
    const handInfo = this.describeHand(player.hand);
    const chatHistory = this.stateManager.getChatMessages().slice(-5); // 直近5件
    const chatContext = chatHistory.map(msg => `${msg.playerName}: ${msg.content}`).join('\n');

    // プロンプトを作成
    const systemPrompt = player.personality.prompt;
    const userPrompt = `あなたは「${player.name}」というプレイヤーです。

手札の情報:
${handInfo}

最近のチャット履歴:
${chatContext || 'まだメッセージはありません'}

手札の情報を基に、他のプレイヤーに役立つ情報を自然な日本語で共有してください。1-2文程度の短いメッセージにしてください。`;

    try {
      const response = await this.chatGPTClient.simpleChat(userPrompt, systemPrompt);
      
      if (response && !response.includes('error')) {
        const message = this.stateManager.addChatMessage(
          player.id,
          player.name,
          response,
          true
        );
        return message;
      }
    } catch (error) {
      console.error('Failed to generate AI message:', error);
    }

    return null;
  }

  /**
   * 手札の情報をテキストで記述
   */
  private describeHand(hand: Player['hand']): string {
    return hand.map((piece, index) => {
      return `断片${index + 1}: 位置(${piece.position.x}, ${piece.position.y}), データ: ${piece.data.substring(0, 50)}...`;
    }).join('\n');
  }

  /**
   * 手動でAIプレイヤーにメッセージを送らせる
   */
  async triggerAIMessage(playerId: string): Promise<ChatMessage | null> {
    const player = this.stateManager.getPlayer(playerId);
    if (!player || !player.isAI) {
      return null;
    }

    return await this.generateAIMessage(player);
  }
}

