# Adfonic Dashboard CSS スタイルガイド

## 1. 全体レイアウト

### ページ構造
```
- 背景色: #F5F5F5 (薄いグレー)
- 最大幅: 1440px
- 中央寄せ配置
- フォントファミリー: 'Inter', 'SF Pro Display', -apple-system, sans-serif
```

---

## 2. ヘッダーセクション（ダークエリア）

### 背景
```css
background: linear-gradient(135deg, #0D0D0D 0%, #1a1a2e 50%, #16213e 100%);
/* 右下に向かって黒からダークブルーへのグラデーション */
/* 右下角に青い光彩効果あり */
```

### ロゴ・ナビゲーションバー
```css
/* ロゴ */
- アイコン: 青い四角形ベースのロゴ (#3B82F6)
- ロゴテキスト: 白 (#FFFFFF), font-weight: 600, font-size: 20px

/* ナビゲーション */
- リンク色: #9CA3AF (グレー)
- アクティブリンク: #FFFFFF (白) + 下線インジケーター
- 下線: 白, width: 40px, height: 2px
- 間隔: gap: 32px
- font-size: 14px

/* 右側メニュー */
- "Add domain", "Help", "Account" ボタン
- 色: #9CA3AF
- 通知アイコン: ベルアイコン
```

### 日付セレクター
```css
- 背景: transparent
- ボーダー: 1px solid #374151
- border-radius: 8px
- padding: 8px 16px
- カレンダーアイコン + テキスト
- 色: #FFFFFF
- font-size: 13px
```

### 広告プラットフォームタブ
```css
/* タブコンテナ */
display: flex;
gap: 12px;

/* 各タブボタン */
background: #1F2937;
border: 1px solid #374151;
border-radius: 8px;
padding: 12px 20px;
color: #9CA3AF;
font-size: 14px;

/* アクティブタブ (Google Ads) */
background: #1F2937;
border: 1px solid #3B82F6; /* 青いボーダー */
color: #FFFFFF;

/* 追加ボタン (+) */
background: #1F2937;
border: 1px solid #374151;
border-radius: 8px;
width: 44px;
height: 44px;
```

### プロフィールセクション
```css
/* アバター */
- 丸いアバター画像 (60x60px)
- 白い背景にキャラクターイラスト

/* ドメイン名 */
- "heartbeat.ua" - 白, font-weight: 600, font-size: 18px

/* Proバッジ */
background: #374151;
border-radius: 20px;
padding: 4px 12px;
color: #FFFFFF;
font-size: 12px;

/* ドロップダウン矢印 */
- 白い下向き矢印アイコン

/* Protectedバッジ */
background: #FFFFFF;
border-radius: 20px;
padding: 6px 16px;
color: #1F2937;
font-size: 13px;
/* 緑のチェックアイコン付き */

/* Protection トグル */
- ラベル: "Protection:" - #9CA3AF
- トグルスイッチ: ON状態 = #3B82F6 (青)
- "On" テキスト: #FFFFFF
```

### 統計カード（3列）
```css
/* カードコンテナ */
display: grid;
grid-template-columns: repeat(3, 1fr);
gap: 16px;

/* 各カード */
background: rgba(31, 41, 55, 0.8); /* 半透明ダークグレー */
border: 1px solid #374151;
border-radius: 16px;
padding: 24px;

/* カードヘッダー */
display: flex;
align-items: center;
gap: 8px;
margin-bottom: 12px;

/* アイコン */
- Cleaner traffic: 円形アイコン (#9CA3AF)
- Total savings: 稲妻アイコン (#FCD34D 黄色)
- Clicks saved: 六角形アイコン (#10B981 緑)

/* ラベル */
color: #9CA3AF;
font-size: 13px;

/* 上昇矢印 */
color: #FCD34D; /* 黄色 */

/* 数値 */
color: #FFFFFF;
font-size: 36px;
font-weight: 700;
```

### Your Savingsカード（右側）
```css
background: #FFFFFF;
border-radius: 16px;
padding: 20px 24px;
box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);

/* タイトル */
"Your savings" + info アイコン
color: #6B7280;
font-size: 14px;

/* 計算式 */
display: flex;
align-items: center;
gap: 8px;

/* 各要素 */
- "Clicks saved" ラベル: #9CA3AF, font-size: 12px
- "21" 数値: 青いボーダーのボックス, padding: 4px 12px
- "×" 演算子: #6B7280
- "CPC" ラベル: #9CA3AF
- "16.21" 数値: 青いボーダーのボックス

/* 結果 */
"$ 340.4"
color: #1F2937;
font-size: 32px;
font-weight: 700;
```

---

## 3. メインコンテンツエリア

### Analytics Report カード
```css
background: #FFFFFF;
border-radius: 20px;
padding: 32px;
box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

/* タイトル */
"Analytics report"
font-size: 20px;
font-weight: 600;
color: #1F2937;

/* Daily/Hourly トグル */
display: flex;
background: #F3F4F6;
border-radius: 8px;
padding: 4px;

/* アクティブボタン */
background: #FFFFFF;
border-radius: 6px;
padding: 8px 16px;
box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

/* メトリクス凡例 */
display: flex;
gap: 40px;

/* 各メトリクス */
- ドット: 8px, border-radius: 50%
- Visits: #3B82F6 (青)
- Visitors from Ads: #F59E0B (オレンジ)
- Unique visitors: #EC4899 (ピンク)
- Blocked IPs: #F97316 (オレンジ)

/* 数値 */
font-size: 24px;
font-weight: 600;
color: #1F2937;

/* ラベル */
font-size: 13px;
color: #6B7280;
```

### グラフスタイル
```css
/* X軸ラベル */
color: #9CA3AF;
font-size: 12px;

/* Y軸ラベル */
color: #9CA3AF;
font-size: 12px;

/* グリッドライン */
stroke: #E5E7EB;
stroke-dasharray: 4 4; /* 点線 */

/* メインライン (Visits) */
stroke: #3B82F6;
stroke-width: 2px;
fill: none;

/* エリア塗りつぶし */
fill: linear-gradient(180deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%);

/* サブライン (Visitors from Ads) */
stroke: #F59E0B;
stroke-width: 2px;
stroke-dasharray: 4 4; /* 点線 */

/* ツールチップ */
background: #1F2937;
border-radius: 8px;
padding: 8px 12px;
color: #FFFFFF;
font-size: 12px;
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
```

---

## 4. Threat Level カード

```css
background: #FFFFFF;
border-radius: 20px;
padding: 24px;
box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

/* タイトル行 */
display: flex;
justify-content: space-between;
align-items: center;

/* タイトル */
"Threat level"
font-size: 18px;
font-weight: 600;
color: #1F2937;

/* ヘルプアイコン */
color: #9CA3AF;
width: 20px;
height: 20px;

/* 各脅威行 */
display: flex;
align-items: center;
gap: 12px;
padding: 12px 0;

/* アイコン（グラデーション円） */
width: 24px;
height: 24px;
border-radius: 50%;

/* Genuine leads */
background: linear-gradient(135deg, #60A5FA, #3B82F6);

/* Competitors */
background: linear-gradient(135deg, #F472B6, #EC4899);

/* Bots */
background: linear-gradient(135deg, #FBBF24, #F59E0B);

/* ラベル */
color: #1F2937;
font-size: 14px;
flex: 1;

/* パーセンテージ */
color: #6B7280;
font-size: 14px;
min-width: 40px;

/* プログレスバー */
height: 16px;
background: #F3F4F6;
border-radius: 4px;
overflow: hidden;

/* プログレスバー内の縦線パターン */
/* 塗りつぶし部分 */
- Genuine leads: 青 (#3B82F6) + 紫 (#A78BFA) グラデーション
- Competitors: ピンク (#EC4899)
- Bots: 黄色 (#F59E0B)

/* 縦線 */
width: 3px;
gap: 3px;
opacity: 1 (塗りつぶし部分), 0.3 (未塗りつぶし部分)
```

---

## 5. Fraud by Device カード

```css
/* セクションタイトル */
"Fraud by device"
font-size: 16px;
font-weight: 600;
color: #1F2937;
margin-bottom: 16px;

/* デバイス行 */
background: #FFFFFF;
border: 1px solid #E5E7EB;
border-radius: 12px;
padding: 16px 20px;
margin-bottom: 8px;
display: flex;
align-items: center;
justify-content: space-between;

/* デバイスアイコン */
color: #1F2937;
width: 24px;
height: 24px;

/* デバイス名 */
color: #1F2937;
font-size: 14px;
margin-left: 12px;
flex: 1;

/* パーセンテージバッジ */
display: flex;
gap: 8px;

/* メインパーセンテージ（青） */
background: #EFF6FF;
color: #3B82F6;
border-radius: 6px;
padding: 4px 10px;
font-size: 13px;
font-weight: 500;

/* 脅威パーセンテージ（ピンク/赤） */
background: #FEF2F2;
color: #EF4444;
border-radius: 6px;
padding: 4px 10px;
font-size: 13px;
font-weight: 500;
```

---

## 6. Fraudulent Campaigns セクション

```css
/* カード */
background: #FFFFFF;
border-radius: 20px;
padding: 24px;

/* タイトル */
"Fraudulent campaigns"
font-size: 18px;
font-weight: 600;
color: #1F2937;

/* キャンペーン名 */
color: #6B7280;
font-size: 13px;

/* 横棒グラフ */
height: 32px;
background: #F3F4F6;
border-radius: 6px;

/* 棒の色 */
- 紫: #8B5CF6
- 青: #3B82F6
- ネイビー: #1E3A5F

/* ツールチップ */
background: #1F2937;
color: #FFFFFF;
border-radius: 8px;
padding: 8px 12px;
/* 三角形のポインター付き */
```

---

## 7. Fraud Type セクション

```css
/* カード */
background: #FFFFFF;
border-radius: 20px;
padding: 24px;

/* タイトル */
"Fraud type"
font-size: 18px;
font-weight: 600;
color: #1F2937;

/* 横棒グラフ */
/* Y軸ラベル */
color: #6B7280;
font-size: 12px;

/* 棒 */
height: 16px;
border-radius: 4px;

/* メイン棒 */
background: linear-gradient(90deg, #1E3A5F, #3B82F6);

/* アクセント棒 */
background: #FCD34D; /* 黄色 */
```

---

## 8. カラーパレット

| 用途 | カラーコード | 説明 |
|------|-------------|------|
| 背景（ページ） | `#F5F5F5` | メイン背景 |
| 背景（ヘッダー） | `#0D0D0D` ~ `#16213e` | グラデーション |
| 背景（カード） | `#FFFFFF` | 白 |
| プライマリブルー | `#3B82F6` | アクセント、リンク |
| セカンダリブルー | `#60A5FA` | ライトブルー |
| テキスト（見出し） | `#1F2937` | ダークグレー |
| テキスト（本文） | `#6B7280` | ミディアムグレー |
| テキスト（補助） | `#9CA3AF` | ライトグレー |
| 成功/正常 | `#10B981` | 緑 |
| 警告 | `#F59E0B` | オレンジ |
| 危険 | `#EF4444` | 赤 |
| ピンク | `#EC4899` | アクセント |
| 黄色 | `#FCD34D` | アクセント |
| 紫 | `#8B5CF6` | アクセント |
| ボーダー | `#E5E7EB` | 薄いグレー |
| ボーダー（ダーク） | `#374151` | ダークモード用 |

---

## 9. タイポグラフィ

```css
/* 見出し1 (数値) */
font-size: 36px;
font-weight: 700;
line-height: 1.2;

/* 見出し2 (セクションタイトル) */
font-size: 20px;
font-weight: 600;
line-height: 1.3;

/* 見出し3 (カードタイトル) */
font-size: 18px;
font-weight: 600;
line-height: 1.4;

/* 本文 */
font-size: 14px;
font-weight: 400;
line-height: 1.5;

/* 小文字/ラベル */
font-size: 13px;
font-weight: 400;
line-height: 1.4;

/* 極小 */
font-size: 12px;
font-weight: 400;
line-height: 1.4;
```

---

## 10. シャドウ・エフェクト

```css
/* カード影 (軽い) */
box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

/* カード影 (通常) */
box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);

/* ホバー影 */
box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);

/* ドロップダウン影 */
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

/* 青い光彩（ヘッダー右下） */
background: radial-gradient(circle at bottom right, rgba(59, 130, 246, 0.3) 0%, transparent 50%);
```

---

## 11. ボーダーラディウス

```css
/* 大きいカード */
border-radius: 20px;

/* 中サイズカード/ボタン */
border-radius: 16px;

/* 小さいボタン/入力 */
border-radius: 8px;

/* バッジ */
border-radius: 20px; /* 完全な丸み */

/* アバター */
border-radius: 50%;
```

---

## 12. レスポンシブ対応

```css
/* デスクトップ (1200px+) */
- グリッド: 3カラム (統計カード)
- グリッド: 2カラム (Analytics + Threat Level)

/* タブレット (768px - 1199px) */
- グリッド: 2カラム (統計カード)
- 縦並び (Analytics, Threat Level)

/* モバイル (< 768px) */
- グリッド: 1カラム
- ナビゲーション: ハンバーガーメニュー
- パディング縮小: 16px
```
