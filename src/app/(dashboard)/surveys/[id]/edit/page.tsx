import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SurveyEditForm } from './SurveyEditForm'

export default async function EditSurveyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // アンケート取得
  const { data: survey, error } = await supabase
    .from('surveys')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !survey) {
    notFound()
  }

  // 作成者チェック
  if (survey.created_by !== user?.id) {
    notFound()
  }

  // 質問取得
  const { data: questions } = await supabase
    .from('questions')
    .select('*')
    .eq('survey_id', id)
    .order('order')

  // 対象者取得
  const { data: targets } = await supabase
    .from('survey_targets')
    .select('user_id')
    .eq('survey_id', id)

  // 結果閲覧者取得
  const { data: viewers } = await supabase
    .from('result_viewers')
    .select('user_id')
    .eq('survey_id', id)

  // 全ユーザー取得
  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('name')

  const formattedQuestions = questions?.map(q => ({
    id: q.id,
    type: q.type as 'single_choice' | 'multiple_choice' | 'text',
    title: q.title,
    options: q.options ?? [],
    required: q.required,
  })) ?? []

  const targetUserIds = targets?.map(t => t.user_id) ?? []
  const resultViewerIds = viewers?.map(v => v.user_id) ?? []

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">アンケートを編集</h1>
      <SurveyEditForm
        surveyId={id}
        initialData={{
          title: survey.title,
          description: survey.description ?? '',
          deadline: new Date(survey.deadline).toISOString().slice(0, 16),
          status: survey.status,
          questions: formattedQuestions,
          targetUserIds,
          resultViewerIds,
        }}
        users={users ?? []}
      />
    </div>
  )
}
