'use client';

import { useRef, useEffect, useState } from 'react';
import { MapCreationManager } from '@/lib/map/MapCreation';

interface MapCanvasProps {
  onMapChange: (paths: string[]) => void;
  width?: number;
  height?: number;
}

export default function MapCanvas({ onMapChange, width = 800, height = 600 }: MapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>('');
  const creationManagerRef = useRef(new MapCreationManager());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 背景を白に
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 既存のパスを描画
    const paths = creationManagerRef.current.getPaths();
    paths.forEach((path) => {
      drawPath(ctx, path);
    });
  }, [width, height]);

  const drawPath = (ctx: CanvasRenderingContext2D, path: string) => {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();

    // 簡易的なSVGパス描画
    const commands = path.match(/[MmLlHhVvCcSsQqTtAaZz][^MmLlHhVvCcSsQqTtAaZz]*/g) || [];
    let currentX = 0;
    let currentY = 0;

    for (const command of commands) {
      const type = command[0];
      const coords = command.slice(1).trim().split(/[\s,]+/).map(Number).filter(n => !isNaN(n));

      switch (type) {
        case 'M':
          if (coords.length >= 2) {
            currentX = coords[0];
            currentY = coords[1];
            ctx.moveTo(currentX, currentY);
          }
          break;
        case 'm':
          if (coords.length >= 2) {
            currentX += coords[0];
            currentY += coords[1];
            ctx.moveTo(currentX, currentY);
          }
          break;
        case 'L':
          if (coords.length >= 2) {
            currentX = coords[0];
            currentY = coords[1];
            ctx.lineTo(currentX, currentY);
          }
          break;
        case 'l':
          if (coords.length >= 2) {
            currentX += coords[0];
            currentY += coords[1];
            ctx.lineTo(currentX, currentY);
          }
          break;
        case 'Z':
        case 'z':
          ctx.closePath();
          break;
      }
    }

    ctx.stroke();
  };

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const pos = getMousePos(e);
    setCurrentPath(`M ${pos.x} ${pos.y}`);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const pos = getMousePos(e);
    setCurrentPath((prev) => `${prev} L ${pos.x} ${pos.y}`);
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // リアルタイムで描画
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const paths = creationManagerRef.current.getPaths();
    paths.forEach((path) => drawPath(ctx, path));
    drawPath(ctx, `${currentPath} L ${pos.x} ${pos.y}`);
  };

  const handleMouseUp = () => {
    if (isDrawing && currentPath) {
      creationManagerRef.current.addPath(currentPath);
      onMapChange(creationManagerRef.current.getPaths());
      setCurrentPath('');
    }
    setIsDrawing(false);
  };

  const handleUndo = () => {
    if (creationManagerRef.current.undo()) {
      const paths = creationManagerRef.current.getPaths();
      onMapChange(paths);
      
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      paths.forEach((path) => drawPath(ctx, path));
    }
  };

  const handleRedo = () => {
    if (creationManagerRef.current.redo()) {
      const paths = creationManagerRef.current.getPaths();
      onMapChange(paths);
      
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      paths.forEach((path) => drawPath(ctx, path));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">地図を作成</h3>
        <div className="flex space-x-2">
          <button
            onClick={handleUndo}
            disabled={!creationManagerRef.current.canUndo()}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Undo
          </button>
          <button
            onClick={handleRedo}
            disabled={!creationManagerRef.current.canRedo()}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Redo
          </button>
        </div>
      </div>
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="border border-gray-300 rounded cursor-crosshair max-w-full h-auto"
          style={{ maxHeight: '500px' }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
      <p className="text-sm text-gray-600 mt-2 text-center">マウスで描画してください</p>
    </div>
  );
}

