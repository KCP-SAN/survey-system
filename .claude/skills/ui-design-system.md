# UI Design System - enquete_all

このスキルは、enquete_allプロジェクトのUI実装時に参照するデザインシステムです。

---

## 1. 全体レイアウト

### ページ構造
```css
/* ベース設定 */
background-color: #F5F5F5;
max-width: 1440px;
margin: 0 auto;
font-family: 'Inter', 'SF Pro Display', -apple-system, sans-serif;
```

---

## 2. カラーパレット

### プライマリカラー
| 用途 | カラーコード | Tailwind |
|------|-------------|----------|
| Primary Blue | `#3B82F6` | `blue-500` |
| Primary Blue Light | `#60A5FA` | `blue-400` |
| Primary Blue Dark | `#1E3A5F` | - |

### ニュートラルカラー
| 用途 | カラーコード | Tailwind |
|------|-------------|----------|
| 背景（ページ） | `#F5F5F5` | `neutral-100` |
| 背景（カード） | `#FFFFFF` | `white` |
| テキスト（見出し） | `#1F2937` | `gray-800` |
| テキスト（本文） | `#6B7280` | `gray-500` |
| テキスト（補助） | `#9CA3AF` | `gray-400` |
| ボーダー | `#E5E7EB` | `gray-200` |
| ボーダー（ダーク） | `#374151` | `gray-700` |

### ステータスカラー
| 用途 | カラーコード | Tailwind |
|------|-------------|----------|
| 成功/完了 | `#10B981` | `emerald-500` |
| 警告/期限近い | `#F59E0B` | `amber-500` |
| 危険/期限切れ | `#EF4444` | `red-500` |
| 情報 | `#3B82F6` | `blue-500` |

### アクセントカラー
| 用途 | カラーコード | Tailwind |
|------|-------------|----------|
| ピンク | `#EC4899` | `pink-500` |
| 黄色 | `#FCD34D` | `amber-300` |
| 紫 | `#8B5CF6` | `violet-500` |
| オレンジ | `#F97316` | `orange-500` |

---

## 3. ダークヘッダー（ヒーローエリア）

### 背景グラデーション
```css
background: linear-gradient(135deg, #0D0D0D 0%, #1a1a2e 50%, #16213e 100%);
/* 右下に青い光彩効果を追加 */
```

```tsx
// Tailwind実装
<div className="bg-gradient-to-br from-[#0D0D0D] via-[#1a1a2e] to-[#16213e] relative">
  {/* 青い光彩 */}
  <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-blue-500/20 blur-3xl rounded-full" />
</div>
```

### ナビゲーション
```css
/* リンク */
color: #9CA3AF;
font-size: 14px;

/* アクティブリンク */
color: #FFFFFF;
/* 下線インジケーター */
border-bottom: 2px solid white;
```

---

## 4. 統計カード

### ダークカード（ヘッダー内）
```css
background: rgba(31, 41, 55, 0.8);
border: 1px solid #374151;
border-radius: 16px;
padding: 24px;
```

```tsx
// Tailwind実装
<div className="bg-gray-800/80 border border-gray-700 rounded-2xl p-6">
  <div className="flex items-center gap-2 mb-3">
    <Icon className="text-gray-400" />
    <span className="text-gray-400 text-sm">ラベル</span>
  </div>
  <p className="text-white text-4xl font-bold">123</p>
</div>
```

### ライトカード（メインエリア）
```css
background: #FFFFFF;
border-radius: 20px;
padding: 24px;
box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
```

```tsx
// Tailwind実装
<div className="bg-white rounded-[20px] p-6 shadow-sm">
  {/* コンテンツ */}
</div>
```

---

## 5. ステータスバッジ

### アンケートステータス
```tsx
// 未回答
<span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-sm">
  未回答
</span>

// 回答済み
<span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-sm">
  回答済み
</span>

// 期限切れ
<span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm">
  期限切れ
</span>

// 下書き
<span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
  下書き
</span>

// 公開中
<span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm">
  公開中
</span>
```

### 期限警告バッジ
```tsx
// 期限が近い（3日以内）
<span className="text-amber-500 flex items-center gap-1">
  <AlertTriangle className="w-4 h-4" />
  残り3日
</span>
```

---

## 6. タイポグラフィ

### フォントサイズ
```css
/* 数値（大） */
font-size: 36px;
font-weight: 700;
line-height: 1.2;

/* セクションタイトル */
font-size: 20px;
font-weight: 600;
line-height: 1.3;

/* カードタイトル */
font-size: 18px;
font-weight: 600;
line-height: 1.4;

/* 本文 */
font-size: 14px;
font-weight: 400;
line-height: 1.5;

/* ラベル/小文字 */
font-size: 13px;
font-weight: 400;
line-height: 1.4;

/* 極小 */
font-size: 12px;
font-weight: 400;
line-height: 1.4;
```

### Tailwind実装
```tsx
<h1 className="text-4xl font-bold">数値表示</h1>
<h2 className="text-xl font-semibold">セクションタイトル</h2>
<h3 className="text-lg font-semibold">カードタイトル</h3>
<p className="text-sm">本文テキスト</p>
<span className="text-xs text-gray-500">補助テキスト</span>
```

---

## 7. ボタン

### プライマリボタン
```tsx
<button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
  送信
</button>
```

### セカンダリボタン
```tsx
<button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
  キャンセル
</button>
```

### アウトラインボタン
```tsx
<button className="border border-gray-300 hover:border-gray-400 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
  下書き保存
</button>
```

### ダークモードボタン（ヘッダー内）
```tsx
<button className="bg-gray-800 border border-gray-700 hover:border-blue-500 text-white px-5 py-3 rounded-lg transition-colors">
  項目
</button>

// アクティブ状態
<button className="bg-gray-800 border border-blue-500 text-white px-5 py-3 rounded-lg">
  選択中
</button>
```

---

## 8. フォーム要素

### テキスト入力
```tsx
<input
  className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
  placeholder="入力してください"
/>
```

### テキストエリア
```tsx
<textarea
  className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none"
  rows={4}
/>
```

### セレクト
```tsx
<select className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:border-blue-500 outline-none bg-white">
  <option>選択してください</option>
</select>
```

### ラジオボタン
```tsx
<label className="flex items-center gap-2 cursor-pointer">
  <input type="radio" className="w-4 h-4 text-blue-500" />
  <span className="text-gray-700">選択肢</span>
</label>
```

### チェックボックス
```tsx
<label className="flex items-center gap-2 cursor-pointer">
  <input type="checkbox" className="w-4 h-4 text-blue-500 rounded" />
  <span className="text-gray-700">選択肢</span>
</label>
```

---

## 9. カードパターン

### アンケートカード
```tsx
<div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
  <div className="flex items-start justify-between mb-3">
    <h3 className="font-semibold text-gray-800">アンケートタイトル</h3>
    <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-xs">
      未回答
    </span>
  </div>
  <p className="text-gray-500 text-sm mb-4">
    期限: 2024/12/15 (残り8日)
  </p>
  <button className="text-blue-500 hover:text-blue-600 text-sm font-medium">
    回答する →
  </button>
</div>
```

### 統計サマリーカード
```tsx
<div className="bg-white rounded-[20px] p-6 shadow-sm">
  <div className="flex items-center gap-2 mb-4">
    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
      <Icon className="w-4 h-4 text-blue-500" />
    </div>
    <span className="text-gray-500 text-sm">回答率</span>
  </div>
  <p className="text-3xl font-bold text-gray-800">80%</p>
  <p className="text-gray-400 text-sm mt-1">24/30人が回答</p>
</div>
```

---

## 10. プログレスバー

### 回答率表示
```tsx
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span className="text-gray-600">回答率</span>
    <span className="font-medium text-gray-800">80%</span>
  </div>
  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
    <div
      className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
      style={{ width: '80%' }}
    />
  </div>
</div>
```

---

## 11. シャドウ・エフェクト

```css
/* カード影（軽い） */
box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
/* Tailwind: shadow-sm */

/* カード影（通常） */
box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
/* Tailwind: shadow */

/* ホバー影 */
box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
/* Tailwind: shadow-lg */

/* ドロップダウン影 */
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
/* Tailwind: shadow-xl */
```

---

## 12. ボーダーラディウス

| サイズ | 値 | Tailwind | 用途 |
|--------|-----|----------|------|
| 大 | 20px | `rounded-[20px]` | 大きいカード |
| 中 | 16px | `rounded-2xl` | 中サイズカード |
| 小 | 8px | `rounded-lg` | ボタン、入力 |
| バッジ | 20px | `rounded-full` | ステータスバッジ |
| 円 | 50% | `rounded-full` | アバター |

---

## 13. レスポンシブ対応

### ブレークポイント
```css
/* デスクトップ (1200px+) */
@media (min-width: 1200px) {
  /* 3カラムグリッド */
}

/* タブレット (768px - 1199px) */
@media (min-width: 768px) and (max-width: 1199px) {
  /* 2カラムグリッド */
}

/* モバイル (< 768px) */
@media (max-width: 767px) {
  /* 1カラム、ハンバーガーメニュー */
  padding: 16px;
}
```

### Tailwind実装
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* カード */}
</div>
```

---

## 14. アニメーション

### ホバートランジション
```tsx
<div className="transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
  {/* カード */}
</div>
```

### フェードイン
```tsx
<div className="animate-fadeIn">
  {/* コンテンツ */}
</div>

// tailwind.config.js に追加
animation: {
  fadeIn: 'fadeIn 0.3s ease-in-out',
},
keyframes: {
  fadeIn: {
    '0%': { opacity: '0' },
    '100%': { opacity: '1' },
  },
},
```

---

## 15. グラフ・チャート用カラー

```typescript
// グラフ用カラーパレット
const chartColors = {
  primary: '#3B82F6',    // 青
  secondary: '#F59E0B',  // オレンジ
  tertiary: '#EC4899',   // ピンク
  quaternary: '#10B981', // 緑
  quinary: '#8B5CF6',    // 紫
};

// グリッドライン
const gridColor = '#E5E7EB';

// ツールチップ
const tooltipStyle = {
  background: '#1F2937',
  color: '#FFFFFF',
  borderRadius: '8px',
  padding: '8px 12px',
};
```

---

## 使用例

### ダッシュボードヘッダー
```tsx
<header className="bg-gradient-to-br from-[#0D0D0D] via-[#1a1a2e] to-[#16213e] relative overflow-hidden">
  <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 blur-3xl rounded-full" />
  <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
    {/* ナビゲーション */}
    {/* 統計カード */}
  </div>
</header>
```

### メインコンテンツ
```tsx
<main className="bg-neutral-100 min-h-screen">
  <div className="max-w-7xl mx-auto px-6 py-8">
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* アンケートカード */}
    </div>
  </div>
</main>
```
