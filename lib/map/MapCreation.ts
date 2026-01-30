import { UserMapData } from '@/types/map';

export interface DrawingAction {
  type: 'draw' | 'erase' | 'shape';
  path: string;
  timestamp: number;
}

export class MapCreationManager {
  private svgPaths: string[] = [];
  private history: DrawingAction[] = [];
  private historyIndex: number = -1;
  private maxHistorySize: number = 50;

  /**
   * パスを追加
   */
  addPath(path: string): void {
    this.svgPaths.push(path);
    this.addToHistory({ type: 'draw', path, timestamp: Date.now() });
  }

  /**
   * パスを削除
   */
  removePath(index: number): void {
    if (index >= 0 && index < this.svgPaths.length) {
      const removed = this.svgPaths.splice(index, 1)[0];
      this.addToHistory({ type: 'erase', path: removed, timestamp: Date.now() });
    }
  }

  /**
   * 全パスを取得
   */
  getPaths(): string[] {
    return [...this.svgPaths];
  }

  /**
   * 全パスをクリア
   */
  clear(): void {
    this.svgPaths = [];
    this.history = [];
    this.historyIndex = -1;
  }

  /**
   * UserMapDataとして取得
   */
  getUserMapData(): UserMapData {
    return {
      svgPaths: this.getPaths(),
      createdAt: new Date(),
    };
  }

  /**
   * UserMapDataから読み込み
   */
  loadFromUserMapData(data: UserMapData): void {
    this.svgPaths = [...data.svgPaths];
    this.history = [];
    this.historyIndex = -1;
  }

  /**
   * Undo
   */
  undo(): boolean {
    if (this.historyIndex < 0) {
      return false;
    }

    const action = this.history[this.historyIndex];
    
    if (action.type === 'draw') {
      // 最後に追加したパスを削除
      const lastIndex = this.svgPaths.length - 1;
      if (lastIndex >= 0) {
        this.svgPaths.pop();
      }
    } else if (action.type === 'erase') {
      // 削除したパスを復元
      this.svgPaths.push(action.path);
    }

    this.historyIndex--;
    return true;
  }

  /**
   * Redo
   */
  redo(): boolean {
    if (this.historyIndex >= this.history.length - 1) {
      return false;
    }

    this.historyIndex++;
    const action = this.history[this.historyIndex];

    if (action.type === 'draw') {
      this.svgPaths.push(action.path);
    } else if (action.type === 'erase') {
      const index = this.svgPaths.findIndex((p) => p === action.path);
      if (index >= 0) {
        this.svgPaths.splice(index, 1);
      }
    }

    return true;
  }

  /**
   * 履歴に追加
   */
  private addToHistory(action: DrawingAction): void {
    // 現在のインデックスより後ろの履歴を削除（分岐した場合）
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    this.history.push(action);
    this.historyIndex = this.history.length - 1;

    // 履歴サイズ制限
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  /**
   * Undo可能か
   */
  canUndo(): boolean {
    return this.historyIndex >= 0;
  }

  /**
   * Redo可能か
   */
  canRedo(): boolean {
    return this.historyIndex < this.history.length - 1;
  }
}

