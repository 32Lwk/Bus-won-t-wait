export interface VisionAPIResponse {
  score: number;
  hints: string[];
  error?: string;
}

export class VisionAPIClient {
  private apiKey: string;
  private baseUrl: string = 'https://api.openai.com/v1/chat/completions';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
  }

  /**
   * 2つの画像を比較して点数とヒントを取得
   */
  async compareMaps(
    correctMapImage: string, // Base64画像
    userMapImage: string // Base64画像
  ): Promise<VisionAPIResponse> {
    if (!this.apiKey) {
      return {
        score: 0,
        hints: [],
        error: 'APIキーが設定されていません',
      };
    }

    try {
      // Base64からdata:image/png;base64,のプレフィックスを除去
      const correctBase64 = correctMapImage.includes(',') 
        ? correctMapImage.split(',')[1] 
        : correctMapImage;
      const userBase64 = userMapImage.includes(',') 
        ? userMapImage.split(',')[1] 
        : userMapImage;

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4-vision-preview',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `以下の2つの地図画像を比較してください。
画像1: 正解の地図
画像2: ユーザーが作成した地図

以下の形式でJSONを返してください：
{
  "score": 0-100の点数,
  "hints": ["違い1", "違い2", "違い3"]
}

多少の誤差は許容してください。`,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/png;base64,${correctBase64}`,
                  },
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/png;base64,${userBase64}`,
                  },
                },
              ],
            },
          ],
          max_tokens: 500,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          score: 0,
          hints: [],
          error: errorData.error?.message || `APIエラー: ${response.status}`,
        };
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '';

      // JSONをパース
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const result = JSON.parse(jsonMatch[0]);
          return {
            score: Math.max(0, Math.min(100, result.score || 0)),
            hints: Array.isArray(result.hints) ? result.hints : [],
          };
        }
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
      }

      // JSONパースに失敗した場合、テキストから点数を抽出
      const scoreMatch = content.match(/score[:\s]*(\d+)/i);
      const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 0;

      return {
        score: Math.max(0, Math.min(100, score)),
        hints: [content.substring(0, 200)],
      };
    } catch (error) {
      console.error('Vision API error:', error);
      return {
        score: 0,
        hints: [],
        error: error instanceof Error ? error.message : '不明なエラーが発生しました',
      };
    }
  }

  /**
   * Vision APIが使用可能かチェック
   */
  isAvailable(): boolean {
    return !!this.apiKey;
  }
}

