import { VisionAPIClient } from '@/lib/ai/VisionAPIClient';
import { FeatureMatcher } from './FeatureMatcher';
import { MapConverter } from '@/lib/map/MapConverter';
import { ValidationResult, ValidationDetails } from '@/types/validation';
import { UserMapData } from '@/types/map';
import { MapData } from '@/types/map';

export class ValidationEngine {
  private visionClient: VisionAPIClient;
  private featureMatcher: FeatureMatcher;

  constructor(apiKey?: string) {
    this.visionClient = new VisionAPIClient(apiKey);
    this.featureMatcher = new FeatureMatcher();
  }

  /**
   * ユーザーが作成したマップを正解マップと比較
   */
  async validate(
    userMap: UserMapData,
    correctMap: MapData,
    width: number = 800,
    height: number = 600
  ): Promise<ValidationResult> {
    // まずVision APIを試行
    if (this.visionClient.isAvailable()) {
      try {
        const result = await this.validateWithVision(userMap, correctMap, width, height);
        if (!result.error) {
          return result;
        }
      } catch (error) {
        console.warn('Vision API failed, falling back to feature matching:', error);
      }
    }

    // フォールバック: 特徴点マッチング
    return await this.validateWithFeatures(userMap, correctMap);
  }

  /**
   * Vision APIを使用した判定
   */
  private async validateWithVision(
    userMap: UserMapData,
    correctMap: MapData,
    width: number,
    height: number
  ): Promise<ValidationResult> {
    // 正解マップを画像に変換
    const correctMapImage = await this.mapToImage(correctMap, width, height);
    
    // ユーザーマップを画像に変換
    const userMapImage = await MapConverter.userMapToImage(userMap, width, height);

    // Vision APIで比較
    const response = await this.visionClient.compareMaps(correctMapImage, userMapImage);

    if (response.error) {
      throw new Error(response.error);
    }

    return {
      score: response.score,
      hints: response.hints,
      method: 'vision',
    };
  }

  /**
   * 特徴点マッチングを使用した判定
   */
  private async validateWithFeatures(
    userMap: UserMapData,
    correctMap: MapData
  ): Promise<ValidationResult> {
    // 正解マップの特徴点を抽出
    const correctPaths = correctMap.pieces.map(piece => piece.data);
    const correctFeatures = this.featureMatcher.extractFeatures(correctPaths);

    // ユーザーマップの特徴点を抽出
    const userFeatures = this.featureMatcher.extractFeatures(userMap.svgPaths);

    // 特徴点を比較
    const matchResult = this.featureMatcher.compareFeatures(correctFeatures, userFeatures);

    // 点数を計算（一致率をそのまま使用）
    const score = Math.round(matchResult.matchRate);

    // ヒントを生成
    const hints = matchResult.differences.map(diff => {
      if (diff.location) {
        return `${diff.description} (位置: ${Math.round(diff.location.x)}, ${Math.round(diff.location.y)})`;
      }
      return diff.description;
    });

    const details: ValidationDetails = {
      matchedFeatures: matchResult.matchedFeatures,
      totalFeatures: matchResult.totalFeatures,
      differences: matchResult.differences,
    };

    return {
      score,
      hints,
      method: 'feature',
      details,
    };
  }

  /**
   * マップデータを画像に変換
   */
  private async mapToImage(
    mapData: MapData,
    width: number,
    height: number
  ): Promise<string> {
    const paths = mapData.pieces.map(piece => piece.data);
    return await MapConverter.svgToImage(paths, width, height);
  }
}

