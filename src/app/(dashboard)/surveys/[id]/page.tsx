import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { ResponseForm } from '@/components/responses/ResponseForm'
import { Calendar, Clock } from 'lucide-react'

export default async function SurveyDetailPage({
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

  // 質問取得
  const { data: questions } = await supabase
    .from('questions')
    .select('*')
    .eq('survey_id', id)
    .order('order')

  // 既存の回答確認
  const { data: existingResponse } = await supabase
    .from('responses')
    .select(`
      *,
      answers(*)
    `)
    .eq('survey_id', id)
    .eq('user_id', user?.id)
    .single()

  const isOwner = survey.created_by === user?.id
  const isResponded = !!existingResponse

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusBadge = () => {
    if (survey.status === 'published') {
      return (
        <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-medium">
          公開中
        </span>
      )
    }
    if (survey.status === 'draft') {
      return (
        <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
          下書き
        </span>
      )
    }
    return (
      <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
        終了
      </span>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-[20px] p-6 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-800">{survey.title}</h1>
            {survey.description && (
              <p className="text-gray-500 mt-2">{survey.description}</p>
            )}
          </div>
          {getStatusBadge()}
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>作成日: {formatDate(survey.created_at)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>期限: {formatDate(survey.deadline)}</span>
          </div>
        </div>
        {isOwner && (
          <div className="flex gap-2 mt-6">
            <Button asChild variant="outline" size="sm">
              <Link href={`/surveys/${id}/edit`}>編集</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href={`/surveys/${id}/results`}>結果を見る</Link>
            </Button>
          </div>
        )}
      </div>

      {isResponded ? (
        <div className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-[20px] p-6">
            <p className="text-center text-emerald-700 font-medium">
              このアンケートには回答済みです。
            </p>
          </div>

          <h2 className="text-xl font-semibold text-gray-800">あなたの回答</h2>
          {questions?.map((question, index) => {
            const answer = existingResponse.answers?.find(
              (a: { question_id: string }) => a.question_id === question.id
            )
            return (
              <div key={question.id} className="bg-white rounded-[20px] p-6 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-3">
                  {index + 1}. {question.title}
                </h3>
                <p className="text-gray-700 bg-neutral-100 p-3 rounded-lg">
                  {Array.isArray(answer?.value)
                    ? answer.value.join(', ')
                    : answer?.value || '(未回答)'}
                </p>
              </div>
            )
          })}
        </div>
      ) : survey.status === 'published' ? (
        <ResponseForm surveyId={id} questions={questions ?? []} />
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-[20px] p-6">
          <p className="text-center text-amber-700 font-medium">
            このアンケートは現在回答を受け付けていません。
          </p>
        </div>
      )}
    </div>
  )
}
