'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MapStorage } from '@/lib/map/MapStorage';
import { MapData } from '@/types/map';

export default function Home() {
  const [maps, setMaps] = useState<MapData[]>([]);

  useEffect(() => {
    const allMaps = MapStorage.getAllMaps();
    setMaps(allMaps);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            バスは待ってくれない
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            チームビルディングカードゲーム
          </p>
          <p className="text-gray-500">
            断片的な情報を共有し、協力して地図を完成させましょう
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link
            href="/maps"
            className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow text-center"
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              マップを選ぶ
            </h2>
            <p className="text-gray-600">
              既存のマップから選んでゲームを開始
            </p>
          </Link>

          <Link
            href="/editor"
            className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow text-center"
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              マップを作成
            </h2>
            <p className="text-gray-600">
              新しいマップを作成してゲームに追加
            </p>
          </Link>
        </div>

        {maps.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              最近のマップ
            </h2>
            <div className="space-y-2">
              {maps.slice(0, 3).map((map) => (
                <Link
                  key={map.id}
                  href={`/game/${map.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-gray-900">{map.name}</h3>
                      <p className="text-sm text-gray-600">
                        難易度: {map.difficulty === 'easy' ? '簡単' : map.difficulty === 'medium' ? '普通' : '難しい'}
                      </p>
                    </div>
                    <span className="text-blue-600">→</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
