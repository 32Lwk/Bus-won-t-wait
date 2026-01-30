'use client';

import { ValidationResult as ValidationResultType } from '@/types/validation';
import { ScoreCalculator } from '@/lib/validation/ScoreCalculator';

interface ValidationResultProps {
  result: ValidationResultType;
}

export default function ValidationResult({ result }: ValidationResultProps) {
  const level = ScoreCalculator.getScoreLevel(result.score);
  const label = ScoreCalculator.getScoreLabel(result.score);
  const isWin = ScoreCalculator.isWin(result.score);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-4">判定結果</h3>
      
      <div className="mb-6">
        <div className="flex items-center space-x-4 mb-2">
          <div className={`text-4xl font-bold ${
            level === 'excellent' ? 'text-green-600' :
            level === 'good' ? 'text-blue-600' :
            level === 'fair' ? 'text-yellow-600' :
            'text-red-600'
          }`}>
            {result.score}%
          </div>
          <div className="text-xl font-semibold text-gray-700">{label}</div>
        </div>
        
        {isWin && (
          <div className="mt-4 p-4 bg-green-100 border border-green-400 rounded-lg">
            <p className="text-green-800 font-semibold">🎉 おめでとうございます！地図が完成しました！</p>
          </div>
        )}
      </div>

      {result.hints.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3">改善点</h4>
          <ul className="space-y-2">
            {result.hints.map((hint, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="text-blue-600 font-semibold">{index + 1}.</span>
                <span className="text-gray-700">{hint}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.details && (
        <div className="mt-4 text-sm text-gray-600">
          <p>一致した特徴点: {result.details.matchedFeatures} / {result.details.totalFeatures}</p>
          <p>判定方法: {result.method === 'vision' ? 'Vision API' : '特徴点マッチング'}</p>
        </div>
      )}
    </div>
  );
}

