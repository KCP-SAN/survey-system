import { createClient } from '@/lib/supabase/server'
import { SurveyForm } from './SurveyForm'

export default async function NewSurveyPage() {
  const supabase = await createClient()

  // 全ユーザー取得（対象者・結果閲覧者選択用）
  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('name')

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">新規アンケート作成</h1>
      <SurveyForm users={users ?? []} />
    </div>
  )
}
