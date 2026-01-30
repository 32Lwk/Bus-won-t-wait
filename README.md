# バスは待ってくれない

チームビルディングカードゲーム「バスは待ってくれない」のWebアプリケーションです。

## 機能

- 5人プレイ（ユーザー1人 + AI 4人）
- チャット機能で情報共有
- マップ作成・編集機能
- 正誤判定システム（Vision API + 特徴点マッチング）
- マップライブラリ管理

## セットアップ

1. 依存関係のインストール
```bash
npm install
```

2. 環境変数の設定
`.env.local`ファイルを作成し、以下を設定：
```
NEXT_PUBLIC_OPENAI_API_KEY=your_api_key_here
```

3. 開発サーバーの起動
```bash
npm run dev
```

4. ブラウザで `http://localhost:3000` を開く

## 使い方

1. ホーム画面から「マップを作成」で新しいマップを作成
2. 「マップを選ぶ」から既存のマップを選択してゲーム開始
3. チャットでAIプレイヤーと情報を共有
4. 得た情報を基に地図を作成
5. 「提出」ボタンで正誤判定

## 技術スタック

- Next.js 14+ (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Zustand (状態管理)
- OpenAI ChatGPT API / Vision API

