import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { ResultsChart } from '@/components/responses/ResultsChart'
import { CSVExportButton } from '@/components/responses/CSVExportButton'
import { Users, BarChart3, UserX } from 'lucide-react'

export default async function SurveyResultsPage({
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

  // 権限チェック（作成者または結果閲覧者）
  const isOwner = survey.created_by === user?.id
  const { data: viewer } = await supabase
    .from('result_viewers')
    .select('*')
    .eq('survey_id', id)
    .eq('user_id', user?.id)
    .single()

  if (!isOwner && !viewer) {
    notFound()
  }

  // 質問取得
  const { data: questions } = await supabase
    .from('questions')
    .select('*')
    .eq('survey_id', id)
    .order('order')

  // 回答取得
  const { data: responses } = await supabase
    .from('responses')
    .select(`
      *,
      answers(*),
      profiles:user_id(name, email)
    `)
    .eq('survey_id', id)

  // 対象者取得
  const { data: targets } = await supabase
    .from('survey_targets')
    .select(`
      *,
      profiles:user_id(id, name, email)
    `)
    .eq('survey_id', id)

  const responseCount = responses?.length ?? 0
  const targetCount = targets?.length ?? 0
  const responseRate = targetCount > 0 ? Math.round((responseCount / targetCount) * 100) : 0

  // 未回答者リスト
  const respondedUserIds = new Set(responses?.map(r => r.user_id))
  const unansweredUsers = targets?.filter(t => !respondedUserIds.has(t.user_id)) ?? []

  // 質問ごとの集計
  const getQuestionResults = (questionId: string, options: string[] | null) => {
    const answers = responses?.flatMap(r => r.answers?.filter((a: { question_id: string }) => a.question_id === questionId)) ?? []

    if (options) {
      // 選択式
      const counts: Record<string, number> = {}
      options.forEach(opt => { counts[opt] = 0 })

      answers.forEach((answer: { value: string | string[] }) => {
        if (Array.isArray(answer.value)) {
          answer.value.forEach(v => {
            if (counts[v] !== undefined) counts[v]++
          })
        } else if (counts[answer.value] !== undefined) {
          counts[answer.value]++
        }
      })

      return Object.entries(counts).map(([name, value]) => ({ name, value }))
    }

    // 記述式
    return answers.map((a: { value: string }) => a.value).filter(Boolean)
  }

  // CSV出力用のデータ生成
  const generateCSVData = () => {
    if (!questions || !responses) return ''

    const headers = ['回答者', '回答日時', ...questions.map(q => q.title)]
    const rows = responses.map(response => {
      const profile = response.profiles as { name: string; email: string } | null
      return [
        profile?.name ?? '不明',
        new Date(response.submitted_at).toLocaleString('ja-JP'),
        ...questions.map(q => {
          const answer = response.answers?.find((a: { question_id: string }) => a.question_id === q.id)
          if (!answer) return ''
          return Array.isArray(answer.value) ? answer.value.join('; ') : answer.value
        })
      ]
    })

    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
  }

  const csvData = generateCSVData()

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{survey.title}</h1>
          <p className="text-gray-500">回答結果</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/surveys/${id}`}>詳細に戻る</Link>
          </Button>
        </div>
      </div>

      {/* 統計サマリー */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-blue-500" />
            </div>
            <span className="text-gray-500 text-sm">回答率</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{responseRate}%</p>
          <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
              style={{ width: `${responseRate}%` }}
            />
          </div>
        </div>
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
              <Users className="w-4 h-4 text-emerald-500" />
            </div>
            <span className="text-gray-500 text-sm">回答数</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{responseCount} / {targetCount}</p>
          <p className="text-gray-400 text-xs mt-1">人が回答</p>
        </div>
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
              <UserX className="w-4 h-4 text-amber-500" />
            </div>
            <span className="text-gray-500 text-sm">未回答者</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{unansweredUsers.length}人</p>
        </div>
      </div>

      {/* 質問ごとの結果 */}
      {questions?.map((question, index) => {
        const results = getQuestionResults(question.id, question.options)

        return (
          <div key={question.id} className="bg-white rounded-[20px] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg font-semibold text-gray-800">
                {index + 1}. {question.title}
              </span>
              {question.required && (
                <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs font-medium">
                  必須
                </span>
              )}
            </div>
            {question.type === 'text' ? (
              <div className="space-y-2">
                {(results as string[]).length === 0 ? (
                  <p className="text-gray-500">回答がありません</p>
                ) : (
                  (results as string[]).map((text, i) => (
                    <div key={i} className="p-3 bg-neutral-100 rounded-lg text-sm text-gray-700">
                      {text}
                    </div>
                  ))
                )}
              </div>
            ) : (
              <ResultsChart data={results as { name: string; value: number }[]} />
            )}
          </div>
        )
      })}

      {/* 未回答者一覧 */}
      {isOwner && unansweredUsers.length > 0 && (
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">未回答者一覧</h3>
          <div className="space-y-2">
            {unansweredUsers.map((target) => {
              const profile = target.profiles as { id: string; name: string; email: string } | null
              return (
                <div key={target.id} className="flex items-center justify-between p-3 bg-neutral-100 rounded-lg">
                  <span className="font-medium text-gray-800">{profile?.name ?? '不明'}</span>
                  <span className="text-sm text-gray-500">{profile?.email}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* CSVエクスポート */}
      <div className="bg-white rounded-[20px] p-6 shadow-sm">
        <CSVExportButton csvData={csvData} filename={`${survey.title}_回答結果.csv`} />
      </div>
    </div>
  )
}
