-- =====================================================
-- Row Level Security (RLS) 設定
-- Supabase Dashboard → SQL Editor で実行してください
-- 001_create_tables.sql の実行後に実行すること
-- =====================================================

-- RLSを有効化
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.result_viewers ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- profiles テーブルのポリシー
-- =====================================================

-- 全ユーザーが他のユーザーのプロフィールを閲覧可能
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (true);

-- 自分のプロフィールのみ更新可能
CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- 自分のプロフィールのみ作成可能
CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- =====================================================
-- surveys テーブルのポリシー
-- =====================================================

-- アンケートの閲覧: 作成者または対象者
CREATE POLICY "surveys_select" ON public.surveys
  FOR SELECT USING (
    created_by = auth.uid() OR
    id IN (SELECT survey_id FROM public.survey_targets WHERE user_id = auth.uid())
  );

-- アンケートの作成: 認証済みユーザー
CREATE POLICY "surveys_insert" ON public.surveys
  FOR INSERT WITH CHECK (created_by = auth.uid());

-- アンケートの更新: 作成者のみ
CREATE POLICY "surveys_update" ON public.surveys
  FOR UPDATE USING (created_by = auth.uid());

-- アンケートの削除: 作成者のみ
CREATE POLICY "surveys_delete" ON public.surveys
  FOR DELETE USING (created_by = auth.uid());

-- =====================================================
-- questions テーブルのポリシー
-- =====================================================

-- 質問の閲覧: アンケートを閲覧できるユーザー
CREATE POLICY "questions_select" ON public.questions
  FOR SELECT USING (
    survey_id IN (
      SELECT id FROM public.surveys
      WHERE created_by = auth.uid() OR
      id IN (SELECT survey_id FROM public.survey_targets WHERE user_id = auth.uid())
    )
  );

-- 質問の作成: アンケート作成者のみ
CREATE POLICY "questions_insert" ON public.questions
  FOR INSERT WITH CHECK (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid())
  );

-- 質問の更新: アンケート作成者のみ
CREATE POLICY "questions_update" ON public.questions
  FOR UPDATE USING (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid())
  );

-- 質問の削除: アンケート作成者のみ
CREATE POLICY "questions_delete" ON public.questions
  FOR DELETE USING (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid())
  );

-- =====================================================
-- survey_targets テーブルのポリシー
-- =====================================================

-- 対象者の閲覧: アンケート作成者のみ
CREATE POLICY "survey_targets_select" ON public.survey_targets
  FOR SELECT USING (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid()) OR
    user_id = auth.uid()
  );

-- 対象者の追加: アンケート作成者のみ
CREATE POLICY "survey_targets_insert" ON public.survey_targets
  FOR INSERT WITH CHECK (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid())
  );

-- 対象者の削除: アンケート作成者のみ
CREATE POLICY "survey_targets_delete" ON public.survey_targets
  FOR DELETE USING (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid())
  );

-- =====================================================
-- responses テーブルのポリシー
-- =====================================================

-- 回答の閲覧: 自分の回答、またはアンケート作成者、または結果閲覧者
CREATE POLICY "responses_select" ON public.responses
  FOR SELECT USING (
    user_id = auth.uid() OR
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid()) OR
    survey_id IN (SELECT survey_id FROM public.result_viewers WHERE user_id = auth.uid())
  );

-- 回答の作成: 対象者のみ
CREATE POLICY "responses_insert" ON public.responses
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    survey_id IN (SELECT survey_id FROM public.survey_targets WHERE user_id = auth.uid())
  );

-- =====================================================
-- answers テーブルのポリシー
-- =====================================================

-- 回答詳細の閲覧: 自分の回答、またはアンケート作成者、または結果閲覧者
CREATE POLICY "answers_select" ON public.answers
  FOR SELECT USING (
    response_id IN (
      SELECT id FROM public.responses
      WHERE user_id = auth.uid() OR
      survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid()) OR
      survey_id IN (SELECT survey_id FROM public.result_viewers WHERE user_id = auth.uid())
    )
  );

-- 回答詳細の作成: 自分の回答のみ
CREATE POLICY "answers_insert" ON public.answers
  FOR INSERT WITH CHECK (
    response_id IN (SELECT id FROM public.responses WHERE user_id = auth.uid())
  );

-- =====================================================
-- result_viewers テーブルのポリシー
-- =====================================================

-- 結果閲覧者の閲覧: アンケート作成者または自分自身
CREATE POLICY "result_viewers_select" ON public.result_viewers
  FOR SELECT USING (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid()) OR
    user_id = auth.uid()
  );

-- 結果閲覧者の追加: アンケート作成者のみ
CREATE POLICY "result_viewers_insert" ON public.result_viewers
  FOR INSERT WITH CHECK (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid())
  );

-- 結果閲覧者の削除: アンケート作成者のみ
CREATE POLICY "result_viewers_delete" ON public.result_viewers
  FOR DELETE USING (
    survey_id IN (SELECT id FROM public.surveys WHERE created_by = auth.uid())
  );
