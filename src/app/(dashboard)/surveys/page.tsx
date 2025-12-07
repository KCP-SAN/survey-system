import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SurveyCard } from '@/components/surveys/SurveyCard'

export default async function SurveysPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>
}) {
  const { filter } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // 対象アンケート取得
  const { data: targetSurveys } = await supabase
    .from('surveys')
    .select(`
      *,
      survey_targets!inner(user_id),
      responses(user_id)
    `)
    .eq('survey_targets.user_id', user?.id)
    .eq('status', 'published')
    .order('deadline', { ascending: true })

  // 自分が作成したアンケート取得
  const { data: mySurveys } = await supabase
    .from('surveys')
    .select(`
      *,
      survey_targets(count),
      responses(count)
    `)
    .eq('created_by', user?.id)
    .order('created_at', { ascending: false })

  const surveysWithStatus = targetSurveys?.map(survey => ({
    ...survey,
    isResponded: survey.responses?.some((r: { user_id: string }) => r.user_id === user?.id) ?? false
  })) ?? []

  const unansweredSurveys = surveysWithStatus.filter(s => !s.isResponded)
  const answeredSurveys = surveysWithStatus.filter(s => s.isResponded)

  const defaultTab = filter === 'mine' ? 'mine' : 'unanswered'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">アンケート一覧</h1>
        <Button asChild className="bg-blue-500 hover:bg-blue-600">
          <Link href="/surveys/new">新規作成</Link>
        </Button>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="bg-white border border-gray-200 p-1 rounded-lg">
          <TabsTrigger
            value="unanswered"
            className="data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-md px-4 py-2"
          >
            未回答 ({unansweredSurveys.length})
          </TabsTrigger>
          <TabsTrigger
            value="answered"
            className="data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-md px-4 py-2"
          >
            回答済み ({answeredSurveys.length})
          </TabsTrigger>
          <TabsTrigger
            value="mine"
            className="data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-md px-4 py-2"
          >
            作成したもの ({mySurveys?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unanswered" className="mt-6">
          {unansweredSurveys.length === 0 ? (
            <div className="bg-white rounded-[20px] p-8 shadow-sm text-center text-gray-500">
              未回答のアンケートはありません
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {unansweredSurveys.map((survey) => (
                <SurveyCard
                  key={survey.id}
                  survey={survey}
                  isOwner={false}
                  isResponded={false}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="answered" className="mt-6">
          {answeredSurveys.length === 0 ? (
            <div className="bg-white rounded-[20px] p-8 shadow-sm text-center text-gray-500">
              回答済みのアンケートはありません
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {answeredSurveys.map((survey) => (
                <SurveyCard
                  key={survey.id}
                  survey={survey}
                  isOwner={false}
                  isResponded={true}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="mine" className="mt-6">
          {mySurveys?.length === 0 ? (
            <div className="bg-white rounded-[20px] p-8 shadow-sm text-center text-gray-500">
              作成したアンケートはありません
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mySurveys?.map((survey) => (
                <SurveyCard
                  key={survey.id}
                  survey={survey}
                  isOwner={true}
                  isResponded={false}
                  responseCount={(survey.responses as { count: number }[])?.[0]?.count ?? 0}
                  targetCount={(survey.survey_targets as { count: number }[])?.[0]?.count ?? 0}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
