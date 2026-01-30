'use client';

import { useState } from 'react';
import { MapStorage } from '@/lib/map/MapStorage';
import { MapData } from '@/types/map';
import { MapGenerator } from '@/lib/map/MapGenerator';
import Link from 'next/link';

export default function EditorPage() {
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');

  const handleCreate = () => {
    if (!name.trim()) {
      alert('マップ名を入力してください');
      return;
    }

    const map = MapGenerator.generateRandomMap(name, difficulty);
    MapStorage.saveMap(map);
    alert('マップを作成しました');
    window.location.href = '/maps';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">マップエディタ</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              マップ名
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="マップ名を入力"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              難易度
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="easy">簡単</option>
              <option value="medium">普通</option>
              <option value="hard">難しい</option>
            </select>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={handleCreate}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              作成
            </button>
            <Link
              href="/maps"
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium text-center"
            >
              キャンセル
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

