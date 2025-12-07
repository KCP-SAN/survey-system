import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { ClipboardList, FileText, Calendar } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // 未回答アンケート取得
  const { data: pendingSurveys } = await supabase
    .from('surveys')
    .select(`
      *,
      survey_targets!inner(user_id),
      responses(user_id)
    `)
    .eq('survey_targets.user_id', user?.id)
    .eq('status', 'published')
    .order('deadline', { ascending: true })

  // 回答済みかどうかをチェック
  const surveysWithStatus = pendingSurveys?.map(survey => ({
    ...survey,
    isResponded: survey.responses?.some((r: { user_id: string }) => r.user_id === user?.id) ?? false
  })) ?? []

  const unansweredSurveys = surveysWithStatus.filter(s => !s.isResponded)

  // 自分が作成したアンケート取得
  const { data: mySurveys } = await supabase
    .from('surveys')
    .select('*')
    .eq('created_by', user?.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const formatDeadline = (deadline: string) => {
    const date = new Date(deadline)
    const now = new Date()
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return { text: '期限切れ', isUrgent: true, isExpired: true }
    if (diffDays === 0) return { text: '本日まで', isUrgent: true, isExpired: false }
    if (diffDays <= 3) return { text: `残り${diffDays}日`, isUrgent: true, isExpired: false }
    return { text: date.toLocaleDateString('ja-JP'), isUrgent: false, isExpired: false }
  }

  const getStatusBadge = (survey: typeof mySurveys extends (infer T)[] | null ? T : never) => {
    if (survey.status === 'published') {
      return (
        <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-medium">
          公開中
        </span>
      )
    }
    if (survey.status === 'draft') {
      return (
        <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">
          下書き
        </span>
      )
    }
    return (
      <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">
        終了
      </span>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">ダッシュボード</h1>
        <Button asChild className="bg-blue-500 hover:bg-blue-600">
          <Link href="/surveys/new">新規アンケート作成</Link>
        </Button>
      </div>

      {/* 統計サマリー */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
              <ClipboardList className="w-4 h-4 text-amber-500" />
            </div>
            <span className="text-gray-500 text-sm">未回答アンケート</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{unansweredSurveys.length}</p>
        </div>
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-500" />
            </div>
            <span className="text-gray-500 text-sm">作成したアンケート</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{mySurveys?.length ?? 0}</p>
        </div>
        <div className="bg-white rounded-[20px] p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
              <Calendar className="w-4 h-4 text-emerald-500" />
            </div>
            <span className="text-gray-500 text-sm">今月の回答数</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">-</p>
        </div>
      </div>

      {/* 未回答アンケート */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">未回答のアンケート</h2>
        {unansweredSurveys.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 shadow-sm text-center text-gray-500">
            未回答のアンケートはありません
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {unansweredSurveys.map((survey) => {
              const deadline = formatDeadline(survey.deadline)
              return (
                <div
                  key={survey.id}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-800 line-clamp-2">{survey.title}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ml-2 ${
                      deadline.isExpired
                        ? 'bg-red-100 text-red-600'
                        : deadline.isUrgent
                        ? 'bg-amber-100 text-amber-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {deadline.text}
                    </span>
                  </div>
                  {survey.description && (
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                      {survey.description}
                    </p>
                  )}
                  <Link
                    href={`/surveys/${survey.id}`}
                    className="text-blue-500 hover:text-blue-600 text-sm font-medium"
                  >
                    回答する →
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 自分が作成したアンケート */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">作成したアンケート</h2>
          <Link href="/surveys?filter=mine" className="text-sm text-blue-500 hover:text-blue-600 font-medium">
            すべて見る →
          </Link>
        </div>
        {mySurveys?.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 shadow-sm text-center text-gray-500">
            作成したアンケートはありません
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mySurveys?.map((survey) => (
              <div
                key={survey.id}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-800 line-clamp-2">{survey.title}</h3>
                  {getStatusBadge(survey)}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link href={`/surveys/${survey.id}/edit`}>編集</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link href={`/surveys/${survey.id}/results`}>結果</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
