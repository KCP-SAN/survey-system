# 設計書

**プロジェクト名**: enquete_all
**作成日**: 2025-12-07

---

## 技術スタック

### フロントエンド
- **フレームワーク**: Next.js 14 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **UIコンポーネント**: shadcn/ui

### バックエンド
- **データベース**: Supabase (PostgreSQL)
- **認証**: Supabase Auth
- **API**: Next.js API Routes + Supabase Client

### 外部サービス
- **メール送信**: Resend
- **ホスティング**: Vercel

---

## システムアーキテクチャ

```
┌─────────────────────────────────────────────────────────┐
│                      Vercel                              │
│  ┌───────────────────────────────────────────────────┐  │
│  │              Next.js 14 (App Router)              │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │  │
│  │  │   Pages     │  │ API Routes  │  │  Server   │ │  │
│  │  │ (React SSR) │  │             │  │  Actions  │ │  │
│  │  └─────────────┘  └─────────────┘  └───────────┘ │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          ▼                 ▼                 ▼
   ┌────────────┐    ┌────────────┐    ┌────────────┐
   │  Supabase  │    │  Supabase  │    │   Resend   │
   │    Auth    │    │  Database  │    │   (Mail)   │
   └────────────┘    └────────────┘    └────────────┘
```

---

## ディレクトリ構成

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # ダッシュボード（未回答一覧）
│   │   ├── surveys/
│   │   │   ├── page.tsx                # 全アンケート一覧
│   │   │   ├── new/
│   │   │   │   └── page.tsx            # アンケート作成
│   │   │   └── [id]/
│   │   │       ├── page.tsx            # アンケート詳細・回答
│   │   │       ├── edit/
│   │   │       │   └── page.tsx        # アンケート編集
│   │   │       └── results/
│   │   │           └── page.tsx        # 回答結果
│   │   └── settings/
│   │       └── page.tsx                # 設定
│   ├── api/
│   │   ├── surveys/
│   │   │   └── route.ts
│   │   ├── responses/
│   │   │   └── route.ts
│   │   └── reminders/
│   │       └── route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                             # shadcn/ui コンポーネント
│   ├── surveys/
│   │   ├── SurveyCard.tsx
│   │   ├── SurveyForm.tsx
│   │   ├── SurveyList.tsx
│   │   └── QuestionEditor.tsx
│   ├── responses/
│   │   ├── ResponseForm.tsx
│   │   └── ResultsChart.tsx
│   └── layout/
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── Footer.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── resend.ts
│   └── utils.ts
├── types/
│   └── index.ts
└── hooks/
    ├── useSurveys.ts
    ├── useResponses.ts
    └── useAuth.ts
```

---

## データモデル

### ER図

```
┌─────────────┐       ┌─────────────────┐       ┌─────────────┐
│    users    │       │     surveys     │       │  questions  │
├─────────────┤       ├─────────────────┤       ├─────────────┤
│ id (PK)     │──┐    │ id (PK)         │──┐    │ id (PK)     │
│ email       │  │    │ title           │  │    │ survey_id   │──┐
│ name        │  │    │ description     │  │    │ type        │  │
│ created_at  │  │    │ created_by (FK) │◄─┘    │ title       │  │
└─────────────┘  │    │ deadline        │       │ options     │  │
                 │    │ status          │       │ required    │  │
                 │    │ created_at      │       │ order       │  │
                 │    └─────────────────┘       └─────────────┘  │
                 │              │                       │        │
                 │              ▼                       │        │
                 │    ┌─────────────────┐              │        │
                 │    │ survey_targets  │              │        │
                 │    ├─────────────────┤              │        │
                 │    │ id (PK)         │              │        │
                 └───►│ survey_id (FK)  │              │        │
                 ┌───►│ user_id (FK)    │              │        │
                 │    └─────────────────┘              │        │
                 │                                     │        │
                 │    ┌─────────────────┐              │        │
                 │    │    responses    │              │        │
                 │    ├─────────────────┤              │        │
                 │    │ id (PK)         │              │        │
                 │    │ survey_id (FK)  │◄─────────────┘        │
                 └────│ user_id (FK)    │                       │
                      │ submitted_at    │                       │
                      └─────────────────┘                       │
                               │                                │
                               ▼                                │
                      ┌─────────────────┐                       │
                      │     answers     │                       │
                      ├─────────────────┤                       │
                      │ id (PK)         │                       │
                      │ response_id(FK) │                       │
                      │ question_id(FK) │◄──────────────────────┘
                      │ value           │
                      └─────────────────┘

┌───────────────────┐
│  result_viewers   │
├───────────────────┤
│ id (PK)           │
│ survey_id (FK)    │
│ user_id (FK)      │
└───────────────────┘
```

### テーブル定義

#### users（Supabase Auth連携）
```typescript
type User = {
  id: string;           // UUID (Supabase Auth)
  email: string;
  name: string;
  created_at: string;   // ISO 8601
};
```

#### surveys（アンケート）
```typescript
type Survey = {
  id: string;           // UUID
  title: string;
  description: string | null;
  created_by: string;   // User ID
  deadline: string;     // ISO 8601
  status: 'draft' | 'published' | 'closed';
  google_form_url: string | null;  // Googleフォーム連携用
  created_at: string;
  updated_at: string;
};
```

#### questions（質問）
```typescript
type QuestionType = 'single_choice' | 'multiple_choice' | 'text';

type Question = {
  id: string;
  survey_id: string;
  type: QuestionType;
  title: string;
  options: string[] | null;  // 選択肢（選択式の場合）
  required: boolean;
  order: number;
};
```

#### survey_targets（対象者）
```typescript
type SurveyTarget = {
  id: string;
  survey_id: string;
  user_id: string;
};
```

#### responses（回答）
```typescript
type Response = {
  id: string;
  survey_id: string;
  user_id: string;
  submitted_at: string;
};
```

#### answers（回答内容）
```typescript
type Answer = {
  id: string;
  response_id: string;
  question_id: string;
  value: string | string[];  // 記述 or 選択肢
};
```

#### result_viewers（結果閲覧権限）
```typescript
type ResultViewer = {
  id: string;
  survey_id: string;
  user_id: string;
};
```

---

## コンポーネント設計

### Component: SurveyCard

**責務**: アンケート一覧で使用するカード表示

```typescript
type SurveyCardProps = {
  survey: Survey;
  status: 'pending' | 'completed';  // 回答状況
  isCreator: boolean;               // 自分が作成者か
};
```

**表示内容**:
- タイトル
- 期限（残り日数）
- ステータスバッジ（未回答/回答済み）
- 作成者の場合は回答率

---

### Component: SurveyForm

**責務**: アンケート作成・編集フォーム

```typescript
type SurveyFormProps = {
  initialData?: Survey;
  onSubmit: (data: SurveyFormData) => void;
  onSaveDraft: (data: SurveyFormData) => void;
};

type SurveyFormData = {
  title: string;
  description: string;
  deadline: Date;
  questions: QuestionFormData[];
  targets: string[];  // user IDs
  viewers: string[];  // user IDs
};
```

---

### Component: QuestionEditor

**責務**: 質問の追加・編集

```typescript
type QuestionEditorProps = {
  question: QuestionFormData;
  onChange: (data: QuestionFormData) => void;
  onDelete: () => void;
};

type QuestionFormData = {
  type: QuestionType;
  title: string;
  options: string[];
  required: boolean;
};
```

---

### Component: ResponseForm

**責務**: アンケート回答フォーム

```typescript
type ResponseFormProps = {
  survey: Survey;
  questions: Question[];
  onSubmit: (answers: AnswerData[]) => void;
};

type AnswerData = {
  question_id: string;
  value: string | string[];
};
```

---

### Component: ResultsChart

**責務**: 回答結果のグラフ表示

```typescript
type ResultsChartProps = {
  question: Question;
  answers: Answer[];
};
```

**表示**:
- 選択式: 円グラフまたは棒グラフ
- 記述式: 回答一覧

---

## 画面設計

### 画面一覧

| 画面 | パス | 説明 |
|------|------|------|
| ログイン | /login | メール/パスワードでログイン |
| ダッシュボード | / | 未回答アンケート一覧 |
| アンケート一覧 | /surveys | 全アンケート（作成含む） |
| アンケート作成 | /surveys/new | 新規作成フォーム |
| アンケート詳細 | /surveys/[id] | 回答フォーム |
| アンケート編集 | /surveys/[id]/edit | 編集フォーム |
| 回答結果 | /surveys/[id]/results | 集計結果表示 |
| 設定 | /settings | プロフィール設定 |

### ワイヤーフレーム

#### ダッシュボード（/）
```
┌─────────────────────────────────────────────────────────┐
│  [Logo] enquete_all           [通知] [ユーザー名 ▼]    │
├─────────────────────────────────────────────────────────┤
│  ┌─────┐                                                │
│  │ 📋  │  未回答のアンケート (3)                        │
│  └─────┘                                                │
│  ┌─────────────────────────────────────────────────┐   │
│  │ 📝 社員満足度調査 2024                           │   │
│  │    期限: 12/15 (残り8日)        [未回答] [回答→] │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │ 📝 忘年会アンケート                              │   │
│  │    期限: 12/10 (残り3日) ⚠️    [未回答] [回答→] │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ───────────────────────────────────────────────────── │
│  自分が作成したアンケート (2)        [+ 新規作成]      │
│  ┌─────────────────────────────────────────────────┐   │
│  │ 📊 ランチ場所アンケート                          │   │
│  │    回答率: 80% (24/30)          [結果を見る →]   │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

#### アンケート回答（/surveys/[id]）
```
┌─────────────────────────────────────────────────────────┐
│  [← 戻る]  社員満足度調査 2024                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  期限: 2024/12/15                                       │
│  作成者: 山田太郎                                       │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  Q1. 現在の職場環境に満足していますか？ *               │
│  ○ とても満足  ○ 満足  ○ 普通  ○ 不満  ○ とても不満   │
│                                                         │
│  Q2. 改善してほしい点を教えてください                   │
│  ┌─────────────────────────────────────────────────┐   │
│  │                                                   │   │
│  │                                                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Q3. 利用したい福利厚生を選んでください（複数可）       │
│  ☐ リモートワーク  ☐ フレックス  ☐ 資格支援  ☐ 食事補助│
│                                                         │
│                          [下書き保存]  [回答を送信]     │
└─────────────────────────────────────────────────────────┘
```

---

## UI/UXデザイン

### カラーパレット

| 用途 | カラー | Tailwind |
|------|--------|----------|
| Primary | #3B82F6 | blue-500 |
| Secondary | #6B7280 | gray-500 |
| Success | #10B981 | emerald-500 |
| Warning | #F59E0B | amber-500 |
| Danger | #EF4444 | red-500 |
| Background | #F9FAFB | gray-50 |
| Card | #FFFFFF | white |

### ステータスバッジ

| ステータス | 色 | 表示 |
|------------|-----|------|
| 未回答 | amber | 未回答 |
| 回答済み | emerald | 回答済み |
| 期限切れ | red | 期限切れ |
| 下書き | gray | 下書き |
| 公開中 | blue | 公開中 |
| 終了 | gray | 終了 |

### レスポンシブデザイン

| ブレークポイント | 幅 | レイアウト |
|------------------|-----|------------|
| Mobile | < 640px | 1カラム |
| Tablet | 640px - 1024px | 2カラム |
| Desktop | > 1024px | サイドバー + メイン |

---

## API設計

### Supabase RLS (Row Level Security)

```sql
-- surveys: 作成者は全操作可、対象者は閲覧可
CREATE POLICY "surveys_select" ON surveys
  FOR SELECT USING (
    created_by = auth.uid() OR
    id IN (SELECT survey_id FROM survey_targets WHERE user_id = auth.uid())
  );

-- responses: 本人の回答のみ操作可
CREATE POLICY "responses_insert" ON responses
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- results: 作成者または閲覧権限者のみ
CREATE POLICY "results_select" ON responses
  FOR SELECT USING (
    survey_id IN (
      SELECT id FROM surveys WHERE created_by = auth.uid()
      UNION
      SELECT survey_id FROM result_viewers WHERE user_id = auth.uid()
    )
  );
```

### メール送信API

```typescript
// POST /api/reminders
type ReminderRequest = {
  survey_id: string;
  user_ids?: string[];  // 省略時は未回答者全員
};

type ReminderResponse = {
  success: boolean;
  sent_count: number;
};
```

---

## セキュリティ設計

### 認証フロー

1. ログイン画面でメール/パスワード入力
2. Supabase Authで認証
3. セッションCookieを発行
4. Middleware でセッション検証
5. 未認証の場合は /login にリダイレクト

### 権限管理

| 操作 | 権限 |
|------|------|
| アンケート作成 | 全員 |
| アンケート編集/削除 | 作成者のみ |
| アンケート回答 | 対象者のみ |
| 結果閲覧 | 作成者 + 指定者 |
| リマインド送信 | 作成者のみ |

---

**作成日**: 2025-12-07
