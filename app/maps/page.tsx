'use client';

import { useState, useEffect } from 'react';
import { MapStorage } from '@/lib/map/MapStorage';
import { MapData } from '@/types/map';
import Link from 'next/link';

export default function MapsPage() {
  const [maps, setMaps] = useState<MapData[]>([]);

  useEffect(() => {
    loadMaps();
  }, []);

  const loadMaps = () => {
    const allMaps = MapStorage.getAllMaps();
    setMaps(allMaps);
  };

  const handleDelete = (id: string) => {
    if (confirm('このマップを削除しますか？')) {
      MapStorage.deleteMap(id);
      loadMaps();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">マップライブラリ</h1>
          <div className="space-x-4">
            <Link
              href="/editor"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              新規作成
            </Link>
            <Link
              href="/"
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              ホームに戻る
            </Link>
          </div>
        </div>

        {maps.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">マップがありません</p>
            <Link
              href="/editor"
              className="text-blue-600 hover:underline"
            >
              最初のマップを作成する
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {maps.map((map) => (
              <div
                key={map.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{map.name}</h2>
                <p className="text-sm text-gray-600 mb-4">
                  難易度: {map.difficulty === 'easy' ? '簡単' : map.difficulty === 'medium' ? '普通' : '難しい'}
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  ピース数: {map.pieces.length}
                </p>
                <div className="flex space-x-2">
                  <Link
                    href={`/game/${map.id}`}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-center"
                  >
                    プレイ
                  </Link>
                  <button
                    onClick={() => handleDelete(map.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    削除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

