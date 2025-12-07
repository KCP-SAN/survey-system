// ユーザープロフィール
export interface Profile {
  id: string
  email: string
  name: string
  created_at: string
}

// アンケート
export interface Survey {
  id: string
  title: string
  description: string | null
  created_by: string
  deadline: string
  status: 'draft' | 'published' | 'closed'
  google_form_url: string | null
  created_at: string
  updated_at: string
}

// 質問タイプ
export type QuestionType = 'single_choice' | 'multiple_choice' | 'text'

// 質問
export interface Question {
  id: string
  survey_id: string
  type: QuestionType
  title: string
  options: string[] | null
  required: boolean
  order: number
}

// アンケート対象者
export interface SurveyTarget {
  id: string
  survey_id: string
  user_id: string
}

// 回答
export interface Response {
  id: string
  survey_id: string
  user_id: string
  submitted_at: string
}

// 回答詳細
export interface Answer {
  id: string
  response_id: string
  question_id: string
  value: string | string[]
}

// 結果閲覧者
export interface ResultViewer {
  id: string
  survey_id: string
  user_id: string
}

// アンケート作成用の型
export interface CreateSurveyInput {
  title: string
  description?: string
  deadline: string
  questions: CreateQuestionInput[]
  target_user_ids: string[]
  result_viewer_ids: string[]
}

export interface CreateQuestionInput {
  type: QuestionType
  title: string
  options?: string[]
  required: boolean
  order: number
}

// アンケート回答用の型
export interface SubmitResponseInput {
  survey_id: string
  answers: SubmitAnswerInput[]
}

export interface SubmitAnswerInput {
  question_id: string
  value: string | string[]
}

// アンケート一覧表示用の拡張型
export interface SurveyWithStatus extends Survey {
  is_responded: boolean
  response_count: number
  target_count: number
}
