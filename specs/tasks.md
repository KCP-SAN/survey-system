# 実装タスク

**プロジェクト名**: enquete_all
**作成日**: 2025-12-07

---

## タスク概要

### 全体の進め方

```
Phase 1: 環境セットアップ
    ↓
Phase 2: 認証・ユーザー管理
    ↓
Phase 3: アンケート基本機能
    ↓
Phase 4: 回答機能
    ↓
Phase 5: 結果閲覧・集計
    ↓
Phase 6: リマインド機能
    ↓
Phase 7: UI/UX改善
    ↓
Phase 8: テスト・デプロイ
```

---

## Phase 1: 環境セットアップ

### 1.1 Next.jsプロジェクト初期化

**タスク**: Next.js 14プロジェクトを作成

```bash
npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*"
```

**完了条件**:
- [ ] プロジェクトが生成される
- [ ] `npm run dev` でローカルサーバーが起動する
- [ ] TypeScript, Tailwind CSSが設定済み

---

### 1.2 shadcn/ui セットアップ

**タスク**: UIコンポーネントライブラリを導入

```bash
npx shadcn@latest init
npx shadcn@latest add button card input label select textarea checkbox radio-group dialog dropdown-menu avatar badge tabs toast
```

**完了条件**:
- [ ] shadcn/uiが初期化される
- [ ] 必要なコンポーネントが追加される

---

### 1.3 Supabase セットアップ

**タスク**: Supabaseプロジェクトを作成し、クライアントを設定

1. https://supabase.com でプロジェクト作成
2. 環境変数を設定

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

3. Supabaseクライアントを作成

**ファイル**: `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`

**完了条件**:
- [ ] Supabaseプロジェクトが作成される
- [ ] 環境変数が設定される
- [ ] クライアントファイルが作成される

**参照**: @specs/design.md のシステムアーキテクチャ

---

### 1.4 ディレクトリ構成作成

**タスク**: プロジェクトのフォルダ構成を作成

```
src/
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   └── api/
├── components/
│   ├── ui/
│   ├── surveys/
│   ├── responses/
│   └── layout/
├── lib/
├── types/
└── hooks/
```

**完了条件**:
- [ ] ディレクトリ構成が作成される
- [ ] 各フォルダに `.gitkeep` または初期ファイルがある

**参照**: @specs/design.md のディレクトリ構成

---

### 1.5 データベーステーブル作成

**タスク**: Supabaseでテーブルを作成

Supabase Dashboard → SQL Editor で以下を実行:

```sql
-- users テーブル（プロフィール用）
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- surveys テーブル
CREATE TABLE public.surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES public.profiles(id) NOT NULL,
  deadline TIMESTAMPTZ NOT NULL,
  status TEXT CHECK (status IN ('draft', 'published', 'closed')) DEFAULT 'draft',
  google_form_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- questions テーブル
CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  type TEXT CHECK (type IN ('single_choice', 'multiple_choice', 'text')) NOT NULL,
  title TEXT NOT NULL,
  options JSONB,
  required BOOLEAN DEFAULT false,
  "order" INTEGER NOT NULL
);

-- survey_targets テーブル
CREATE TABLE public.survey_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  UNIQUE(survey_id, user_id)
);

-- responses テーブル
CREATE TABLE public.responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(survey_id, user_id)
);

-- answers テーブル
CREATE TABLE public.answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  response_id UUID REFERENCES public.responses(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  value JSONB NOT NULL
);

-- result_viewers テーブル
CREATE TABLE public.result_viewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  UNIQUE(survey_id, user_id)
);
```

**完了条件**:
- [ ] 全テーブルが作成される
- [ ] 外部キー制約が設定される

**参照**: @specs/design.md のデータモデル

---

### 1.6 RLS（Row Level Security）設定

**タスク**: テーブルのアクセス制御を設定

```sql
-- RLSを有効化
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.result_viewers ENABLE ROW LEVEL SECURITY;

-- profiles: 自分のプロフィールは閲覧・編集可、他者は閲覧のみ
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- surveys: 作成者は全操作可、対象者は閲覧可
CREATE POLICY "surveys_select" ON public.surveys FOR SELECT USING (
  created_by = auth.uid() OR
  id IN (SELECT survey_id FROM public.survey_targets WHERE user_id = auth.uid())
);
CREATE POLICY "surveys_insert" ON public.surveys FOR INSERT WITH CHECK (created_by = auth.uid());
CREATE POLICY "surveys_update" ON public.surveys FOR UPDATE USING (created_by = auth.uid());
CREATE POLICY "surveys_delete" ON public.surveys FOR DELETE USING (created_by = auth.uid());

-- 他のテーブルも同様に設定...
```

**完了条件**:
- [ ] 全テーブルでRLSが有効化される
- [ ] 適切なポリシーが設定される

**参照**: @specs/design.md のAPI設計

---

## Phase 2: 認証・ユーザー管理

### 2.1 型定義の作成

**タスク**: `src/types/index.ts` を作成

**完了条件**:
- [ ] 型定義が作成される
- [ ] TypeScriptエラーがない

**参照**: @specs/design.md のデータモデル

**依存**: Phase 1完了

---

### 2.2 認証ミドルウェア

**タスク**: `src/middleware.ts` を作成

- 未認証ユーザーを `/login` にリダイレクト
- 認証済みユーザーが `/login` にアクセスしたら `/` にリダイレクト

**完了条件**:
- [ ] ミドルウェアが動作する
- [ ] 認証状態に応じてリダイレクトされる

**参照**: @specs/design.md のセキュリティ設計

---

### 2.3 ログインページ

**タスク**: `src/app/(auth)/login/page.tsx` を作成

- メールアドレス/パスワードフォーム
- Supabase Authでログイン
- エラー表示

**完了条件**:
- [ ] ログインフォームが表示される
- [ ] 正しい認証情報でログインできる
- [ ] エラー時にメッセージが表示される

**参照**:
- @specs/requirements.md のUS-1
- @.claude/skills/ui-design-system.md

---

### 2.4 認証レイアウト

**タスク**: `src/app/(auth)/layout.tsx` を作成

- 中央寄せのシンプルなレイアウト
- ロゴ表示

**完了条件**:
- [ ] 認証ページ用レイアウトが適用される

---

### 2.5 ユーザー登録（初期設定）

**タスク**: Supabase Dashboardで初期ユーザーを作成

- 30人分のユーザーを作成（または招待機能を実装）

**完了条件**:
- [ ] テスト用ユーザーが作成される
- [ ] ログインできることを確認

---

## Phase 3: アンケート基本機能

### 3.1 ダッシュボードレイアウト

**タスク**: `src/app/(dashboard)/layout.tsx` を作成

- ヘッダー（ロゴ、ナビゲーション、ユーザーメニュー）
- サイドバー（オプション）
- レスポンシブ対応

**完了条件**:
- [ ] ダッシュボードレイアウトが表示される
- [ ] ナビゲーションが動作する
- [ ] ログアウトできる

**参照**:
- @specs/design.md の画面設計
- @.claude/skills/ui-design-system.md

---

### 3.2 ダッシュボードページ

**タスク**: `src/app/(dashboard)/page.tsx` を作成

- 未回答アンケート一覧
- 自分が作成したアンケート一覧
- 統計サマリー

**完了条件**:
- [ ] 未回答アンケートが表示される
- [ ] 回答済み/未回答のステータスがわかる
- [ ] 期限が表示される

**参照**:
- @specs/requirements.md のUS-2
- @specs/design.md のワイヤーフレーム

---

### 3.3 SurveyCardコンポーネント

**タスク**: `src/components/surveys/SurveyCard.tsx` を作成

- タイトル、期限、ステータス表示
- 期限が近い場合の警告表示
- 回答ボタン/結果ボタン

**完了条件**:
- [ ] カードが正しく表示される
- [ ] ステータスバッジが適切に表示される

**参照**: @specs/design.md のコンポーネント設計

---

### 3.4 アンケート一覧ページ

**タスク**: `src/app/(dashboard)/surveys/page.tsx` を作成

- 全アンケート一覧
- フィルター（未回答/回答済み/自分が作成）
- 新規作成ボタン

**完了条件**:
- [ ] アンケート一覧が表示される
- [ ] フィルターが動作する

---

### 3.5 アンケート作成ページ

**タスク**: `src/app/(dashboard)/surveys/new/page.tsx` を作成

- タイトル、説明、期限の入力
- 質問の追加（選択式/記述式）
- 対象者の選択
- 結果閲覧者の選択
- 下書き保存/公開

**完了条件**:
- [ ] アンケートを作成できる
- [ ] 質問を追加・削除・並び替えできる
- [ ] 対象者を選択できる
- [ ] 下書き保存ができる
- [ ] 公開ができる

**参照**: @specs/requirements.md のUS-4, US-5

---

### 3.6 QuestionEditorコンポーネント

**タスク**: `src/components/surveys/QuestionEditor.tsx` を作成

- 質問タイプ選択（単一選択/複数選択/記述）
- 選択肢の追加・削除
- 必須フラグ
- ドラッグ&ドロップ（オプション）

**完了条件**:
- [ ] 質問を編集できる
- [ ] 選択肢を追加・削除できる

**参照**: @specs/design.md のコンポーネント設計

---

### 3.7 アンケート編集ページ

**タスク**: `src/app/(dashboard)/surveys/[id]/edit/page.tsx` を作成

- 既存データの読み込み
- 編集・保存

**完了条件**:
- [ ] 既存アンケートを編集できる
- [ ] 変更を保存できる

---

## Phase 4: 回答機能

### 4.1 アンケート詳細・回答ページ

**タスク**: `src/app/(dashboard)/surveys/[id]/page.tsx` を作成

- アンケート情報の表示
- 質問の表示
- 回答フォーム
- 送信機能

**完了条件**:
- [ ] アンケートが表示される
- [ ] 各質問に回答できる
- [ ] 回答を送信できる
- [ ] 送信後は「回答済み」になる

**参照**:
- @specs/requirements.md のUS-3
- @specs/design.md のワイヤーフレーム

---

### 4.2 ResponseFormコンポーネント

**タスク**: `src/components/responses/ResponseForm.tsx` を作成

- 単一選択（ラジオボタン）
- 複数選択（チェックボックス）
- 記述式（テキストエリア）
- バリデーション（必須チェック）

**完了条件**:
- [ ] 各質問タイプに対応したフォームが表示される
- [ ] 必須項目のバリデーションが動作する

**参照**: @specs/design.md のコンポーネント設計

---

### 4.3 回答済み確認

**タスク**: 回答済みアンケートの表示を実装

- 回答済みの場合は回答内容を表示
- 再回答は不可（または設定で許可）

**完了条件**:
- [ ] 回答済みの場合は回答内容が表示される
- [ ] 回答フォームは表示されない

---

## Phase 5: 結果閲覧・集計

### 5.1 結果閲覧ページ

**タスク**: `src/app/(dashboard)/surveys/[id]/results/page.tsx` を作成

- 回答率の表示
- 質問ごとの集計結果
- 選択式はグラフ表示
- 記述式は回答一覧
- CSVエクスポート

**完了条件**:
- [ ] 結果が表示される
- [ ] グラフが表示される
- [ ] CSVでエクスポートできる

**参照**: @specs/requirements.md のUS-6

---

### 5.2 ResultsChartコンポーネント

**タスク**: `src/components/responses/ResultsChart.tsx` を作成

- 円グラフまたは棒グラフ
- recharts または Chart.js を使用

**完了条件**:
- [ ] 選択式の結果がグラフで表示される

**参照**:
- @specs/design.md のコンポーネント設計
- @.claude/skills/ui-design-system.md のグラフ用カラー

---

### 5.3 未回答者一覧

**タスク**: 未回答者の表示機能を実装

- 未回答者リスト
- 回答済み人数/対象人数
- 回答率

**完了条件**:
- [ ] 未回答者が表示される
- [ ] 回答率が表示される

**参照**: @specs/requirements.md のUS-7

---

## Phase 6: リマインド機能

### 6.1 Resendセットアップ

**タスク**: メール送信サービスを設定

1. https://resend.com でアカウント作成
2. APIキーを取得
3. 環境変数を設定

```bash
# .env.local
RESEND_API_KEY=your-api-key
```

**完了条件**:
- [ ] Resendアカウントが作成される
- [ ] APIキーが設定される

---

### 6.2 リマインドAPI

**タスク**: `src/app/api/reminders/route.ts` を作成

- 手動リマインド送信エンドポイント
- 未回答者にメール送信

**完了条件**:
- [ ] APIが動作する
- [ ] メールが送信される

**参照**: @specs/requirements.md のUS-8

---

### 6.3 リマインドボタン

**タスク**: 結果ページにリマインドボタンを追加

- クリックでリマインドAPI呼び出し
- 送信完了通知

**完了条件**:
- [ ] ボタンクリックでリマインドが送信される
- [ ] 成功/失敗のフィードバックが表示される

---

### 6.4 自動リマインド（Cron）

**タスク**: 自動リマインドを設定

- Vercel Cron Jobs または Supabase Edge Functions
- 期限X日前に自動送信

**完了条件**:
- [ ] 自動リマインドが動作する

**優先度**: 発展（時間があれば）

---

## Phase 7: UI/UX改善

### 7.1 レスポンシブ対応

**タスク**: 全ページをモバイル対応

- ヘッダーのハンバーガーメニュー
- カードのレイアウト調整
- フォームの使いやすさ向上

**完了条件**:
- [ ] スマートフォンで使いやすい

**参照**: @.claude/skills/ui-design-system.md

---

### 7.2 ローディング・エラー表示

**タスク**: ローディングとエラー状態を実装

- ローディングスピナー
- スケルトンUI
- エラーメッセージ

**完了条件**:
- [ ] ローディング中の表示がある
- [ ] エラー時にメッセージが表示される

---

### 7.3 トースト通知

**タスク**: 操作完了時の通知を実装

- 保存成功
- 送信成功
- エラー通知

**完了条件**:
- [ ] 操作後にトースト通知が表示される

---

### 7.4 アクセシビリティ

**タスク**: アクセシビリティを向上

- キーボード操作
- スクリーンリーダー対応
- カラーコントラスト

**完了条件**:
- [ ] キーボードで操作できる
- [ ] ARIA属性が設定される

---

## Phase 8: テスト・デプロイ

### 8.1 動作確認

**タスク**: 全機能の動作確認

チェックリスト:
- [ ] ログイン/ログアウト
- [ ] アンケート作成
- [ ] 対象者指定
- [ ] アンケート回答
- [ ] 結果閲覧
- [ ] リマインド送信
- [ ] レスポンシブ表示

---

### 8.2 Vercelデプロイ

**タスク**: 本番環境にデプロイ

1. GitHubにプッシュ
2. Vercelと連携
3. 環境変数を設定
4. デプロイ

**完了条件**:
- [ ] Vercelにデプロイされる
- [ ] 本番URLでアクセスできる
- [ ] 全機能が動作する

---

### 8.3 ドメイン設定（オプション）

**タスク**: カスタムドメインを設定

**完了条件**:
- [ ] カスタムドメインでアクセスできる

---

## 全体の完了条件

- [ ] すべてのPhaseが完了している
- [ ] @specs/requirements.md のすべての受け入れ基準を満たす
- [ ] 30人のユーザーがログインして利用できる
- [ ] Vercelにデプロイされ、社内からアクセスできる

---

## 発展タスク（時間があれば）

### Googleフォーム連携
- [ ] GoogleフォームURLの登録
- [ ] 対象者・期限の設定
- [ ] 回答状況の手動更新

**参照**: @specs/requirements.md のUS-9

### その他の改善
- [ ] ダークモード対応
- [ ] 通知設定（リマインド頻度など）
- [ ] アンケートテンプレート機能
- [ ] 回答の匿名化オプション

---

**作成日**: 2025-12-07
