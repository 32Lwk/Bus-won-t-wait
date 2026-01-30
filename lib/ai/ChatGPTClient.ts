export interface ChatGPTMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatGPTResponse {
  content: string;
  error?: string;
}

export class ChatGPTClient {
  private apiKey: string;
  private baseUrl: string = 'https://api.openai.com/v1/chat/completions';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
    
    if (!this.apiKey) {
      console.warn('OpenAI API key is not set');
    }
  }

  /**
   * ChatGPT APIを呼び出してテキスト応答を取得
   */
  async chat(
    messages: ChatGPTMessage[],
    model: string = 'gpt-4',
    temperature: number = 0.7
  ): Promise<ChatGPTResponse> {
    if (!this.apiKey) {
      return {
        content: '',
        error: 'APIキーが設定されていません',
      };
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          content: '',
          error: errorData.error?.message || `APIエラー: ${response.status}`,
        };
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '';

      return { content };
    } catch (error) {
      console.error('ChatGPT API error:', error);
      return {
        content: '',
        error: error instanceof Error ? error.message : '不明なエラーが発生しました',
      };
    }
  }

  /**
   * シンプルなプロンプトで応答を取得
   */
  async simpleChat(prompt: string, systemPrompt?: string): Promise<string> {
    const messages: ChatGPTMessage[] = [];
    
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    
    messages.push({ role: 'user', content: prompt });

    const response = await this.chat(messages);
    return response.content || '';
  }
}

