# 🐰 Music Rabbit and Fox 🦊

ウサギがキツネの股間を叩くと音階が鳴るジョークアプリです。

![Demo](https://img.shields.io/badge/demo-live-brightgreen)
![React](https://img.shields.io/badge/React-18.3-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF)

## ✨ 特徴

- 🎵 **8音階対応**: ド・レ・ミ・ファ・ソ・ラ・シ・ド（高）の8つの音階を演奏可能
- 🎨 **滑らかなアニメーション**: ウサギの腕が360度回転してキツネを叩くアニメーション
- 📱 **モバイル最適化**: レスポンシブデザインでスマートフォンでも快適に動作
- 🔊 **Web Audio API**: プログラマティックに生成された高品質な音声
- ⚡ **高速動作**: Viteによる高速な開発体験とビルド

## 🎮 使い方

1. 画面下部の音階ボタンをタップまたはクリック
2. ウサギの腕が振り下ろされ、キツネが振動
3. 選択した音階の「ポコッ」という音が鳴る

## 🛠️ 技術スタック

- **フレームワーク**: React 18.3
- **言語**: TypeScript 5.6
- **ビルドツール**: Vite 6.0
- **音声生成**: Web Audio API
  - オシレーター（sine波・triangle波）
  - リバーブエフェクト
  - 動的な周波数変調

## 🚀 セットアップ

### 前提条件

- Node.js 18以上
- pnpm（推奨）または npm

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd music-rabbit-and-fox

# 依存関係をインストール
pnpm install
```

### 開発サーバーの起動

```bash
pnpm dev
```

ブラウザで http://localhost:5173 を開きます。

### ビルド

```bash
pnpm build
```

ビルド結果は `dist` ディレクトリに出力されます。

### プレビュー

```bash
pnpm preview
```

## 🎵 音階設定

音階は `src/hooks/usePokoSound.ts` で定義されています：

```typescript
export const SCALE_FREQUENCIES = {
  C4: 262, // ド
  D4: 294, // レ
  E4: 330, // ミ
  F4: 349, // ファ
  G4: 392, // ソ
  A4: 440, // ラ
  B4: 494, // シ
  C5: 523, // ド（高）
} as const;
```

音の特性は `SOUND_CONFIG` で調整可能です：

```typescript
const SOUND_CONFIG = {
  main: {
    duration: 0.15,           // メイン音の長さ (秒)
    volume: 0.5,              // メイン音の音量 (0-1)
    type: "sine",             // メイン音の波形
    frequencyDropRatio: 0.5,  // 周波数の下降率
    frequencyMultiplier: 1.5, // 基本周波数に対する倍率
  },
  harmonic: {
    volume: 0.15,             // 倍音の音量
    type: "triangle",         // 倍音の波形
    frequencyMultiplier: 2.5, // 基本周波数に対する倍率
  },
  reverb: {
    wetGain: 0.15,            // リバーブのウェット量 (0-1)
    decayTime: 0.3,           // リバーブの減衰時間 (秒)
  },
};
```

## 🎨 アニメーション設定

アニメーションは `src/App.css` で調整可能です：

```css
@keyframes arm-slap {
  0% { transform: rotate(0deg); }
  30% { transform: rotate(-60deg); }  /* 振りかぶる */
  70% { transform: rotate(300deg); }  /* 360度回転 */
  100% { transform: rotate(360deg); } /* 振り下ろす */
}

@keyframes fox-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-3px); }
  75% { transform: translateX(3px); }
}
```

## 📱 レスポンシブ対応

- **デスクトップ**: 最大幅450pxで中央配置
- **モバイル**: 画面サイズに応じて画像を自動スケーリング
- **ボタン**: 下部に固定されたナビゲーションバー風のレイアウト

## 📄 ライセンス

MIT License

## 🤝 コントリビューション

バグ報告や機能提案は Issue でお願いします。
プルリクエストも歓迎します！

---

Made with ❤️ and 🎵
