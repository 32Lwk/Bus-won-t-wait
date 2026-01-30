import { FeaturePoint } from '@/types/validation';

export interface FeatureMatchResult {
  matchedFeatures: number;
  totalFeatures: number;
  matchRate: number;
  differences: Array<{
    type: 'missing' | 'extra' | 'position';
    description: string;
    location?: { x: number; y: number };
  }>;
}

export class FeatureMatcher {
  private tolerance: number = 10; // ピクセル単位の許容範囲

  /**
   * SVGパスから特徴点を抽出
   */
  extractFeatures(svgPaths: string[]): FeaturePoint[] {
    const features: FeaturePoint[] = [];

    for (const path of svgPaths) {
      const points = this.parseSVGPath(path);
      
      // 端点を追加
      if (points.length > 0) {
        features.push({
          x: points[0].x,
          y: points[0].y,
          type: 'endpoint',
        });
        if (points.length > 1) {
          features.push({
            x: points[points.length - 1].x,
            y: points[points.length - 1].y,
            type: 'endpoint',
          });
        }
      }

      // 曲がり角を検出
      for (let i = 1; i < points.length - 1; i++) {
        const angle = this.calculateAngle(
          points[i - 1],
          points[i],
          points[i + 1]
        );
        
        // 角度が急に変わる点を曲がり角として検出
        if (Math.abs(angle) > Math.PI / 6) { // 30度以上
          features.push({
            x: points[i].x,
            y: points[i].y,
            type: 'corner',
          });
        }
      }
    }

    // 交差点を検出（複数のパスが近い点）
    const intersections = this.findIntersections(svgPaths);
    features.push(...intersections);

    return features;
  }

  /**
   * 2つのマップの特徴点を比較
   */
  compareFeatures(
    correctFeatures: FeaturePoint[],
    userFeatures: FeaturePoint[]
  ): FeatureMatchResult {
    const matched: Set<number> = new Set();
    const differences: FeatureMatchResult['differences'] = [];

    // ユーザーの特徴点を正解とマッチング
    for (let i = 0; i < userFeatures.length; i++) {
      const userFeature = userFeatures[i];
      let found = false;

      for (let j = 0; j < correctFeatures.length; j++) {
        if (matched.has(j)) continue;

        const correctFeature = correctFeatures[j];
        const distance = this.calculateDistance(userFeature, correctFeature);

        if (distance <= this.tolerance) {
          matched.add(j);
          found = true;
          break;
        }
      }

      if (!found) {
        differences.push({
          type: 'extra',
          description: `${userFeature.type}が余分にあります`,
          location: { x: userFeature.x, y: userFeature.y },
        });
      }
    }

    // 正解にあってユーザーにない特徴点
    for (let i = 0; i < correctFeatures.length; i++) {
      if (!matched.has(i)) {
        const feature = correctFeatures[i];
        differences.push({
          type: 'missing',
          description: `${feature.type}が欠けています`,
          location: { x: feature.x, y: feature.y },
        });
      }
    }

    const matchRate = correctFeatures.length > 0
      ? (matched.size / correctFeatures.length) * 100
      : 0;

    return {
      matchedFeatures: matched.size,
      totalFeatures: correctFeatures.length,
      matchRate,
      differences: differences.slice(0, 5), // 最大5つまで
    };
  }

  /**
   * SVGパスをパースして座標点の配列に変換
   */
  private parseSVGPath(path: string): Array<{ x: number; y: number }> {
    const points: Array<{ x: number; y: number }> = [];
    const commands = path.match(/[MmLlHhVvCcSsQqTtAaZz][^MmLlHhVvCcSsQqTtAaZz]*/g) || [];

    let currentX = 0;
    let currentY = 0;

    for (const command of commands) {
      const type = command[0];
      const coords = command.slice(1).trim().split(/[\s,]+/).map(Number).filter(n => !isNaN(n));

      switch (type) {
        case 'M': // Move to (absolute)
        case 'm': // Move to (relative)
          if (coords.length >= 2) {
            if (type === 'M') {
              currentX = coords[0];
              currentY = coords[1];
            } else {
              currentX += coords[0];
              currentY += coords[1];
            }
            points.push({ x: currentX, y: currentY });
          }
          break;
        case 'L': // Line to (absolute)
        case 'l': // Line to (relative)
          if (coords.length >= 2) {
            if (type === 'L') {
              currentX = coords[0];
              currentY = coords[1];
            } else {
              currentX += coords[0];
              currentY += coords[1];
            }
            points.push({ x: currentX, y: currentY });
          }
          break;
        case 'Z': // Close path
        case 'z':
          if (points.length > 0) {
            points.push({ x: points[0].x, y: points[0].y });
          }
          break;
      }
    }

    return points;
  }

  /**
   * 3点の角度を計算
   */
  private calculateAngle(
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    p3: { x: number; y: number }
  ): number {
    const angle1 = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const angle2 = Math.atan2(p3.y - p2.y, p3.x - p2.x);
    return angle2 - angle1;
  }

  /**
   * 2点間の距離を計算
   */
  private calculateDistance(
    p1: FeaturePoint,
    p2: FeaturePoint
  ): number {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * 交差点を検出
   */
  private findIntersections(svgPaths: string[]): FeaturePoint[] {
    const intersections: FeaturePoint[] = [];
    const allPoints: Array<{ x: number; y: number; pathIndex: number }> = [];

    // 全パスから点を収集
    svgPaths.forEach((path, pathIndex) => {
      const points = this.parseSVGPath(path);
      points.forEach(point => {
        allPoints.push({ ...point, pathIndex });
      });
    });

    // 近接する点をグループ化
    const groups: Array<Array<{ x: number; y: number }>> = [];
    
    for (const point of allPoints) {
      let added = false;
      for (const group of groups) {
        const groupCenter = this.getGroupCenter(group);
        if (this.calculateDistance(point, groupCenter) <= this.tolerance * 2) {
          group.push(point);
          added = true;
          break;
        }
      }
      if (!added) {
        groups.push([point]);
      }
    }

    // 複数のパスが交わる点を交差点として追加
    groups.forEach(group => {
      if (group.length >= 2) {
        const center = this.getGroupCenter(group);
        intersections.push({
          x: center.x,
          y: center.y,
          type: 'intersection',
        });
      }
    });

    return intersections;
  }

  /**
   * グループの中心点を取得
   */
  private getGroupCenter(
    group: Array<{ x: number; y: number }>
  ): { x: number; y: number } {
    const sumX = group.reduce((sum, p) => sum + p.x, 0);
    const sumY = group.reduce((sum, p) => sum + p.y, 0);
    return {
      x: sumX / group.length,
      y: sumY / group.length,
    };
  }

  /**
   * 許容範囲を設定
   */
  setTolerance(tolerance: number): void {
    this.tolerance = tolerance;
  }
}

