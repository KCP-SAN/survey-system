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

interface SurveyEditFormProps {
  surveyId: string
  initialData: {
    title: string
    description: string
    deadline: string
    status: string
    questions: Question[]
    targetUserIds: string[]
    resultViewerIds: string[]
  }
  users: Profile[]
}

export function SurveyEditForm({ surveyId, initialData, users }: SurveyEditFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [title, setTitle] = useState(initialData.title)
  const [description, setDescription] = useState(initialData.description)
  const [deadline, setDeadline] = useState(initialData.deadline)
  const [questions, setQuestions] = useState<Question[]>(initialData.questions)
  const [targetUserIds, setTargetUserIds] = useState<string[]>(initialData.targetUserIds)
  const [resultViewerIds, setResultViewerIds] = useState<string[]>(initialData.resultViewerIds)

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      { id: crypto.randomUUID(), type: 'single_choice', title: '', options: [''], required: false },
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

      // アンケート更新
      const { error: surveyError } = await supabase
        .from('surveys')
        .update({
          title,
          description: description || null,
          deadline: new Date(deadline).toISOString(),
          status,
        })
        .eq('id', surveyId)

      if (surveyError) throw surveyError

      // 既存の質問を削除して再作成
      await supabase.from('questions').delete().eq('survey_id', surveyId)

      const questionsToInsert = questions.map((q, index) => ({
        survey_id: surveyId,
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

      // 対象者を更新
      await supabase.from('survey_targets').delete().eq('survey_id', surveyId)

      const targetsToInsert = targetUserIds.map(userId => ({
        survey_id: surveyId,
        user_id: userId,
      }))

      const { error: targetsError } = await supabase
        .from('survey_targets')
        .insert(targetsToInsert)

      if (targetsError) throw targetsError

      // 結果閲覧者を更新
      await supabase.from('result_viewers').delete().eq('survey_id', surveyId)

      if (resultViewerIds.length > 0) {
        const viewersToInsert = resultViewerIds.map(userId => ({
          survey_id: surveyId,
          user_id: userId,
        }))

        const { error: viewersError } = await supabase
          .from('result_viewers')
          .insert(viewersToInsert)

        if (viewersError) throw viewersError
      }

      toast.success('アンケートを更新しました')
      router.push('/surveys')
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error('エラーが発生しました')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('このアンケートを削除しますか？この操作は取り消せません。')) {
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.from('surveys').delete().eq('id', surveyId)

      if (error) throw error

      toast.success('アンケートを削除しました')
      router.push('/surveys')
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error('削除に失敗しました')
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

      <div className="flex justify-between">
        <Button
          type="button"
          variant="destructive"
          onClick={handleDelete}
          disabled={isLoading}
        >
          削除
        </Button>
        <div className="flex gap-4">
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
    </div>
  )
}
