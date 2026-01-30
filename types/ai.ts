export interface AIPersonality {
  id: string;
  name: string;
  description: string;
  prompt: string; // ChatGPT API用のプロンプト
  traits: string[]; // 性格特性
}

export interface AIPlayerAction {
  playerId: string;
  message: string;
  timestamp: Date;
}

