'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { MapStorage } from '@/lib/map/MapStorage';
import { GameEngine } from '@/lib/game/GameEngine';
import { GameStateManager } from '@/lib/game/GameState';
import { AIPlayerController } from '@/lib/ai/AIPlayerController';
import { ValidationEngine } from '@/lib/validation/ValidationEngine';
import { MapCreationManager } from '@/lib/map/MapCreation';
import { MapConverter } from '@/lib/map/MapConverter';
import { defaultPersonalities } from '@/lib/ai/AIPersonalities';
import { ChatMessage } from '@/types/chat';
import { UserMapData } from '@/types/map';
import { ValidationResult } from '@/types/validation';
import ChatPanel from '@/components/game/ChatPanel';
import PlayerHand from '@/components/game/PlayerHand';
import MapCanvas from '@/components/game/MapCanvas';
import ValidationResultComponent from '@/components/game/ValidationResult';
import Link from 'next/link';

export default function GamePage() {
  const params = useParams();
  const mapId = params.id as string;
  
  const [gameState, setGameState] = useState<GameStateManager | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userMap, setUserMap] = useState<UserMapData | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const gameEngineRef = useRef<GameEngine | null>(null);
  const aiControllerRef = useRef<AIPlayerController | null>(null);
  const creationManagerRef = useRef(new MapCreationManager());

  useEffect(() => {
    initializeGame();
    
    // メッセージを定期的に更新
    const interval = setInterval(() => {
      if (gameState) {
        setMessages([...gameState.getChatMessages()]);
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      if (aiControllerRef.current) {
        aiControllerRef.current.stopRandomSharing();
      }
    };
  }, [mapId, gameState]);

  const initializeGame = () => {
    const mapData = MapStorage.getMap(mapId);
    if (!mapData) {
      alert('マップが見つかりません');
      return;
    }

    const engine = new GameEngine();
    const stateManager = engine.initializeGame(mapData, ['あなた', 'AI1', 'AI2', 'AI3', 'AI4'], defaultPersonalities);
    
    gameEngineRef.current = engine;
    
    const aiController = new AIPlayerController(stateManager);
    aiControllerRef.current = aiController;
    aiController.startRandomSharing();

    setGameState(stateManager);
    setMessages(stateManager.getChatMessages());
  };

  const handleSendMessage = (content: string) => {
    if (!gameState) return;
    
    const userPlayer = gameState.getUserPlayer();
    if (!userPlayer) return;

    const message = gameState.addChatMessage(
      userPlayer.id,
      userPlayer.name,
      content,
      false
    );

    setMessages([...gameState.getChatMessages()]);
  };

  const handleMapChange = (paths: string[]) => {
    const userMapData: UserMapData = {
      svgPaths: paths,
      createdAt: new Date(),
    };
    setUserMap(userMapData);
    if (gameState) {
      gameState.setUserMap(userMapData);
    }
  };

  const handleSubmit = async () => {
    if (!userMap || !gameState || isSubmitting) return;

    setIsSubmitting(true);
    
    try {
      const mapData = MapStorage.getMap(mapId);
      if (!mapData) {
        alert('マップデータが見つかりません');
        return;
      }

      // 画像に変換
      const userMapImage = await MapConverter.userMapToImage(userMap, mapData.size.width, mapData.size.height);
      userMap.canvasData = userMapImage;

      // 正誤判定
      const validationEngine = new ValidationEngine();
      const result = await validationEngine.validate(userMap, mapData, mapData.size.width, mapData.size.height);
      
      gameState.setValidationResult(result);
      setValidationResult(result);
    } catch (error) {
      console.error('Validation error:', error);
      alert('判定中にエラーが発生しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">ゲームを読み込み中...</p>
        </div>
      </div>
    );
  }

  const userPlayer = gameState.getUserPlayer();
  const state = gameState.getState();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* メインコンテンツ */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-white">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">バスは待ってくれない</h1>
              <Link
                href="/maps"
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                マップ一覧に戻る
              </Link>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-6xl mx-auto space-y-6">
              {userPlayer && (
                <PlayerHand pieces={userPlayer.hand} playerName={userPlayer.name} />
              )}

              <MapCanvas onMapChange={handleMapChange} />

              {validationResult && (
                <ValidationResultComponent result={validationResult} />
              )}

              <div className="flex justify-center">
                <button
                  onClick={handleSubmit}
                  disabled={!userMap || isSubmitting}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-lg"
                >
                  {isSubmitting ? '判定中...' : '提出'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* チャットパネル */}
        <div className="w-80 flex-shrink-0">
          <ChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            currentPlayerId={userPlayer?.id || ''}
          />
        </div>
      </div>
    </div>
  );
}

