import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Survey } from '@/types'

interface SurveyCardProps {
  survey: Survey
  isOwner: boolean
  isResponded: boolean
  responseCount?: number
  targetCount?: number
}

export function SurveyCard({
  survey,
  isOwner,
  isResponded,
  responseCount,
  targetCount,
}: SurveyCardProps) {
  const formatDeadline = (deadline: string) => {
    const date = new Date(deadline)
    const now = new Date()
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return { text: '期限切れ', isUrgent: true, isExpired: true }
    if (diffDays === 0) return { text: '本日まで', isUrgent: true, isExpired: false }
    if (diffDays <= 3) return { text: `残り${diffDays}日`, isUrgent: true, isExpired: false }
    return { text: date.toLocaleDateString('ja-JP'), isUrgent: false, isExpired: false }
  }

  const deadline = formatDeadline(survey.deadline)

  const getStatusBadge = () => {
    if (survey.status === 'draft') {
      return (
        <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">
          下書き
        </span>
      )
    }
    if (survey.status === 'closed') {
      return (
        <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium">
          終了
        </span>
      )
    }
    if (isResponded) {
      return (
        <span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-xs font-medium">
          回答済み
        </span>
      )
    }
    if (deadline.isExpired) {
      return (
        <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-medium">
          期限切れ
        </span>
      )
    }
    if (deadline.isUrgent) {
      return (
        <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-xs font-medium">
          {deadline.text}
        </span>
      )
    }
    return (
      <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-xs font-medium">
        未回答
      </span>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-semibold text-gray-800 line-clamp-2">{survey.title}</h3>
        {getStatusBadge()}
      </div>

      {survey.description && (
        <p className="text-gray-500 text-sm mb-4 line-clamp-2">
          {survey.description}
        </p>
      )}

      {isOwner && responseCount !== undefined && targetCount !== undefined && (
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">回答率</span>
            <span className="font-medium text-gray-800">
              {targetCount > 0 ? Math.round((responseCount / targetCount) * 100) : 0}%
            </span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
              style={{ width: `${targetCount > 0 ? (responseCount / targetCount) * 100 : 0}%` }}
            />
          </div>
          <p className="text-gray-400 text-xs mt-1">{responseCount}/{targetCount}人が回答</p>
        </div>
      )}

      <div className="flex gap-2">
        {isOwner ? (
          <>
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href={`/surveys/${survey.id}/edit`}>編集</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href={`/surveys/${survey.id}/results`}>結果</Link>
            </Button>
          </>
        ) : isResponded ? (
          <Link
            href={`/surveys/${survey.id}`}
            className="text-blue-500 hover:text-blue-600 text-sm font-medium"
          >
            回答を確認 →
          </Link>
        ) : survey.status === 'published' ? (
          <Link
            href={`/surveys/${survey.id}`}
            className="text-blue-500 hover:text-blue-600 text-sm font-medium"
          >
            回答する →
          </Link>
        ) : null}
      </div>
    </div>
  )
}
