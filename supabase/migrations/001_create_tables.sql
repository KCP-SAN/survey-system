-- =====================================================
-- アンケートシステム テーブル作成
-- Supabase Dashboard → SQL Editor で実行してください
-- =====================================================

-- profiles テーブル（ユーザープロフィール）
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- surveys テーブル（アンケート）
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

-- questions テーブル（質問）
CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  type TEXT CHECK (type IN ('single_choice', 'multiple_choice', 'text')) NOT NULL,
  title TEXT NOT NULL,
  options JSONB,
  required BOOLEAN DEFAULT false,
  "order" INTEGER NOT NULL
);

-- survey_targets テーブル（アンケート対象者）
CREATE TABLE public.survey_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  UNIQUE(survey_id, user_id)
);

-- responses テーブル（回答）
CREATE TABLE public.responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(survey_id, user_id)
);

-- answers テーブル（回答詳細）
CREATE TABLE public.answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  response_id UUID REFERENCES public.responses(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  value JSONB NOT NULL
);

-- result_viewers テーブル（結果閲覧権限）
CREATE TABLE public.result_viewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES public.surveys(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  UNIQUE(survey_id, user_id)
);

-- インデックス作成
CREATE INDEX idx_surveys_created_by ON public.surveys(created_by);
CREATE INDEX idx_surveys_status ON public.surveys(status);
CREATE INDEX idx_surveys_deadline ON public.surveys(deadline);
CREATE INDEX idx_questions_survey_id ON public.questions(survey_id);
CREATE INDEX idx_survey_targets_survey_id ON public.survey_targets(survey_id);
CREATE INDEX idx_survey_targets_user_id ON public.survey_targets(user_id);
CREATE INDEX idx_responses_survey_id ON public.responses(survey_id);
CREATE INDEX idx_responses_user_id ON public.responses(user_id);
CREATE INDEX idx_answers_response_id ON public.answers(response_id);
CREATE INDEX idx_result_viewers_survey_id ON public.result_viewers(survey_id);

-- updated_at を自動更新するトリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_surveys_updated_at
    BEFORE UPDATE ON public.surveys
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
