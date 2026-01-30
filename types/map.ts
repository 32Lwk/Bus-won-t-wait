export interface MapData {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  size: { width: number; height: number };
  pieces: MapPiece[];
  metadata: {
    createdAt: string;
    author?: string;
  };
}

export interface MapPiece {
  id: string;
  data: string; // SVGパスまたはCanvasデータ
  position: { x: number; y: number };
}

export interface UserMapData {
  svgPaths: string[]; // SVGパスデータ
  canvasData?: string; // Canvas画像データ（Base64）
  createdAt: Date;
}

export interface MapDifference {
  type: 'missing' | 'extra' | 'position';
  description: string;
  location?: { x: number; y: number };
}

