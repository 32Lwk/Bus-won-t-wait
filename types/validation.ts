import { MapDifference } from './map';

export interface ValidationResult {
  score: number; // 0-100のパーセンテージ
  hints: string[];
  method: 'vision' | 'feature';
  details?: ValidationDetails;
}

export interface ValidationDetails {
  matchedFeatures: number;
  totalFeatures: number;
  differences: MapDifference[];
}

export interface FeaturePoint {
  x: number;
  y: number;
  type: 'intersection' | 'corner' | 'endpoint';
}

