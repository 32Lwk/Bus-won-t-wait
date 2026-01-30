import { ValidationResult } from '@/types/validation';

export class ScoreCalculator {
  /**
   * 点数から評価レベルを取得
   */
  static getScoreLevel(score: number): 'excellent' | 'good' | 'fair' | 'poor' {
    if (score >= 90) return 'excellent';
    if (score >= 70) return 'good';
    if (score >= 50) return 'fair';
    return 'poor';
  }

  /**
   * 評価レベルの日本語ラベル
   */
  static getScoreLabel(score: number): string {
    const level = this.getScoreLevel(score);
    const labels = {
      excellent: '優秀',
      good: '良好',
      fair: '普通',
      poor: '要改善',
    };
    return labels[level];
  }

  /**
   * 点数に基づいてフィードバックメッセージを生成
   */
  static generateFeedback(result: ValidationResult): string {
    const { score, hints } = result;
    const level = this.getScoreLevel(score);

    let message = `点数: ${score}% (${this.getScoreLabel(score)})\n\n`;

    if (level === 'excellent') {
      message += '素晴らしい！地図はほぼ完璧です。\n';
    } else if (level === 'good') {
      message += '良い出来です。いくつかの改善点があります。\n';
    } else if (level === 'fair') {
      message += '基本的な構造は合っていますが、詳細に注意が必要です。\n';
    } else {
      message += 'もう一度情報を確認して、地図を作り直してみましょう。\n';
    }

    if (hints.length > 0) {
      message += '\n改善点:\n';
      hints.forEach((hint, index) => {
        message += `${index + 1}. ${hint}\n`;
      });
    }

    return message;
  }

  /**
   * 勝利条件を満たしているかチェック
   */
  static isWin(score: number, threshold: number = 80): boolean {
    return score >= threshold;
  }
}

