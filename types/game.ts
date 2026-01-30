import { MapPiece, UserMapData } from './map';
import { AIPersonality } from './ai';
import { ChatMessage } from './chat';
import { ValidationResult } from './validation';

export interface GameState {
  mapId: string;
  players: Player[];
  chatMessages: ChatMessage[];
  userMap: UserMapData | null;
  validationResult: ValidationResult | null;
  isComplete: boolean;
}

export interface Player {
  id: string;
  name: string;
  hand: MapPiece[];
  isAI: boolean;
  personality?: AIPersonality;
}

