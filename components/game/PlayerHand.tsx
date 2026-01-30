'use client';

import { MapPiece } from '@/types/map';

interface PlayerHandProps {
  pieces: MapPiece[];
  playerName: string;
}

// SVGパスから主要な座標点を抽出してテキストで表現
function describePath(path: string): string {
  const commands = path.match(/[MmLlHhVvCcSsQqTtAaZz][^MmLlHhVvCcSsQqTtAaZz]*/g) || [];
  const points: Array<{ x: number; y: number }> = [];
  
  let currentX = 0;
  let currentY = 0;

  for (const command of commands) {
    const type = command[0];
    const values = command.slice(1).trim().split(/[\s,]+/).map(Number).filter(n => !isNaN(n));

    switch (type) {
      case 'M':
        if (values.length >= 2) {
          currentX = values[0];
          currentY = values[1];
          points.push({ x: currentX, y: currentY });
        }
        break;
      case 'm':
        if (values.length >= 2) {
          currentX += values[0];
          currentY += values[1];
          points.push({ x: currentX, y: currentY });
        }
        break;
      case 'L':
        if (values.length >= 2) {
          currentX = values[0];
          currentY = values[1];
          points.push({ x: currentX, y: currentY });
        }
        break;
      case 'l':
        if (values.length >= 2) {
          currentX += values[0];
          currentY += values[1];
          points.push({ x: currentX, y: currentY });
        }
        break;
      case 'Z':
      case 'z':
        if (points.length > 0) {
          points.push({ x: points[0].x, y: points[0].y });
        }
        break;
    }
  }

  if (points.length === 0) {
    return 'データなし';
  }

  // 最初と最後の点、中間点を抽出
  const startPoint = points[0];
  const endPoint = points[points.length - 1];
  const midPoint = points.length > 2 ? points[Math.floor(points.length / 2)] : null;

  let description = `開始: (${Math.round(startPoint.x)}, ${Math.round(startPoint.y)})`;
  if (midPoint) {
    description += `\n中間: (${Math.round(midPoint.x)}, ${Math.round(midPoint.y)})`;
  }
  description += `\n終了: (${Math.round(endPoint.x)}, ${Math.round(endPoint.y)})`;
  description += `\n点の数: ${points.length}`;

  return description;
}

export default function PlayerHand({ pieces, playerName }: PlayerHandProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">{playerName}の手札</h3>
      <div className="grid grid-cols-2 gap-3">
        {pieces.map((piece, index) => (
          <div
            key={piece.id}
            className="border border-gray-300 rounded p-3 bg-gray-50"
          >
            <div className="text-sm font-semibold text-gray-900 mb-2">
              断片 {index + 1}
            </div>
            <div className="text-xs text-gray-700 space-y-1 whitespace-pre-line">
              <div>基準位置: ({Math.round(piece.position.x)}, {Math.round(piece.position.y)})</div>
              <div className="mt-2 font-mono text-xs">
                {describePath(piece.data)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

