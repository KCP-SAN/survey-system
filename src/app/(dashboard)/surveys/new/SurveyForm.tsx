'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { QuestionEditor } from '@/components/surveys/QuestionEditor'
import { UserSelector } from '@/components/surveys/UserSelector'
import { toast } from 'sonner'
import type { Profile, QuestionType } from '@/types'

interface Question {
  id: string
  type: QuestionType
  title: string
  options: string[]
  required: boolean
}

interface SurveyFormProps {
  users: Profile[]
}

let questionCounter = 0
const generateQuestionId = () => `q-${Date.now()}-${++questionCounter}`

export function SurveyForm({ users }: SurveyFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [questions, setQuestions] = useState<Question[]>(() => [
    { id: 'q-initial-0', type: 'single_choice', title: '', options: [''], required: false },
  ])
  const [targetUserIds, setTargetUserIds] = useState<string[]>([])
  const [resultViewerIds, setResultViewerIds] = useState<string[]>([])

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      { id: generateQuestionId(), type: 'single_choice', title: '', options: [''], required: false },
    ])
  }

  const handleUpdateQuestion = (index: number, question: Question) => {
    const newQuestions = [...questions]
    newQuestions[index] = question
    setQuestions(newQuestions)
  }

  const handleDeleteQuestion = (index: number) => {
    if (questions.length === 1) {
      toast.error('最低1つの質問が必要です')
      return
    }
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const handleMoveQuestion = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1
    const newQuestions = [...questions]
    ;[newQuestions[index], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[index]]
    setQuestions(newQuestions)
  }

  const validateForm = () => {
    if (!title.trim()) {
      toast.error('タイトルを入力してください')
      return false
    }
    if (!deadline) {
      toast.error('期限を設定してください')
      return false
    }
    if (targetUserIds.length === 0) {
      toast.error('対象者を選択してください')
      return false
    }
    for (const q of questions) {
      if (!q.title.trim()) {
        toast.error('すべての質問に質問文を入力してください')
        return false
      }
      if (q.type !== 'text' && q.options.some(o => !o.trim())) {
        toast.error('すべての選択肢を入力してください')
        return false
      }
    }
    return true
  }

  const handleSubmit = async (status: 'draft' | 'published') => {
    if (status === 'published' && !validateForm()) return

    setIsLoading(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        toast.error('ログインが必要です')
        return
      }

      // アンケート作成
      const { data: survey, error: surveyError } = await supabase
        .from('surveys')
        .insert({
          title,
          description: description || null,
          deadline: new Date(deadline).toISOString(),
          created_by: user.id,
          status,
        })
        .select()
        .single()

      if (surveyError) throw surveyError

      // 質問作成
      const questionsToInsert = questions.map((q, index) => ({
        survey_id: survey.id,
        type: q.type,
        title: q.title,
        options: q.type === 'text' ? null : q.options,
        required: q.required,
        order: index,
      }))

      const { error: questionsError } = await supabase
        .from('questions')
        .insert(questionsToInsert)

      if (questionsError) throw questionsError

      // 対象者設定
      const targetsToInsert = targetUserIds.map(userId => ({
        survey_id: survey.id,
        user_id: userId,
      }))

      const { error: targetsError } = await supabase
        .from('survey_targets')
        .insert(targetsToInsert)

      if (targetsError) throw targetsError

      // 結果閲覧者設定
      if (resultViewerIds.length > 0) {
        const viewersToInsert = resultViewerIds.map(userId => ({
          survey_id: survey.id,
          user_id: userId,
        }))

        const { error: viewersError } = await supabase
          .from('result_viewers')
          .insert(viewersToInsert)

        if (viewersError) throw viewersError
      }

      toast.success(status === 'draft' ? '下書きを保存しました' : 'アンケートを公開しました')
      router.push('/surveys')
      router.refresh()
    } catch (error: unknown) {
      console.error('Survey creation error:', error)
      let message = 'Unknown error'
      if (error && typeof error === 'object') {
        const err = error as { message?: string; code?: string; details?: string }
        message = err.message || err.details || err.code || JSON.stringify(error)
      }
      toast.error(`エラー: ${message}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[20px] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">基本情報</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-gray-700">タイトル *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="アンケートのタイトル"
              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-gray-700">説明</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="アンケートの説明（任意）"
              rows={3}
              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deadline" className="text-gray-700">回答期限 *</Label>
            <Input
              id="deadline"
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[20px] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">質問</h2>
        <div className="space-y-4">
          {questions.map((question, index) => (
            <QuestionEditor
              key={question.id}
              question={question}
              index={index}
              onUpdate={(q) => handleUpdateQuestion(index, q)}
              onDelete={() => handleDeleteQuestion(index)}
              onMoveUp={() => handleMoveQuestion(index, 'up')}
              onMoveDown={() => handleMoveQuestion(index, 'down')}
              isFirst={index === 0}
              isLast={index === questions.length - 1}
            />
          ))}
          <Button type="button" variant="outline" onClick={handleAddQuestion}>
            質問を追加
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-[20px] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">対象者設定</h2>
        <div className="space-y-6">
          <UserSelector
            users={users}
            selectedIds={targetUserIds}
            onChange={setTargetUserIds}
            label="アンケート対象者 *"
          />
          <UserSelector
            users={users}
            selectedIds={resultViewerIds}
            onChange={setResultViewerIds}
            label="結果閲覧者（作成者以外）"
          />
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSubmit('draft')}
          disabled={isLoading}
        >
          下書き保存
        </Button>
        <Button
          type="button"
          onClick={() => handleSubmit('published')}
          disabled={isLoading}
          className="bg-blue-500 hover:bg-blue-600"
        >
          {isLoading ? '保存中...' : '公開する'}
        </Button>
      </div>
    </div>
  )
}
