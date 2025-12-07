'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import type { Question } from '@/types'

interface ResponseFormProps {
  surveyId: string
  questions: Question[]
}

export function ResponseForm({ surveyId, questions }: ResponseFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})

  const handleSingleChoiceChange = (questionId: string, value: string) => {
    setAnswers({ ...answers, [questionId]: value })
  }

  const handleMultipleChoiceChange = (questionId: string, option: string, checked: boolean) => {
    const current = (answers[questionId] as string[]) || []
    if (checked) {
      setAnswers({ ...answers, [questionId]: [...current, option] })
    } else {
      setAnswers({ ...answers, [questionId]: current.filter((v) => v !== option) })
    }
  }

  const handleTextChange = (questionId: string, value: string) => {
    setAnswers({ ...answers, [questionId]: value })
  }

  const validateAnswers = () => {
    for (const question of questions) {
      if (question.required) {
        const answer = answers[question.id]
        if (!answer || (Array.isArray(answer) && answer.length === 0)) {
          toast.error(`「${question.title}」は必須項目です`)
          return false
        }
        if (typeof answer === 'string' && !answer.trim()) {
          toast.error(`「${question.title}」は必須項目です`)
          return false
        }
      }
    }
    return true
  }

  const handleSubmit = async () => {
    if (!validateAnswers()) return

    setIsLoading(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        toast.error('ログインが必要です')
        return
      }

      // 回答レコード作成
      const { data: response, error: responseError } = await supabase
        .from('responses')
        .insert({
          survey_id: surveyId,
          user_id: user.id,
        })
        .select()
        .single()

      if (responseError) throw responseError

      // 回答詳細作成
      const answersToInsert = questions.map((question) => ({
        response_id: response.id,
        question_id: question.id,
        value: answers[question.id] ?? (question.type === 'multiple_choice' ? [] : ''),
      }))

      const { error: answersError } = await supabase
        .from('answers')
        .insert(answersToInsert)

      if (answersError) throw answersError

      toast.success('回答を送信しました')
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error('エラーが発生しました')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {questions.map((question, index) => (
        <div key={question.id} className="bg-white rounded-[20px] p-6 shadow-sm">
          <div className="flex items-start gap-2 mb-4">
            <span className="text-lg font-semibold text-gray-800">
              {index + 1}. {question.title}
            </span>
            {question.required && (
              <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs font-medium">
                必須
              </span>
            )}
          </div>

          {question.type === 'single_choice' && question.options && (
            <RadioGroup
              value={(answers[question.id] as string) || ''}
              onValueChange={(value) => handleSingleChoiceChange(question.id, value)}
            >
              <div className="space-y-3">
                {question.options.map((option, optIndex) => (
                  <div key={optIndex} className="flex items-center space-x-3">
                    <RadioGroupItem
                      value={option}
                      id={`${question.id}-${optIndex}`}
                      className="text-blue-500"
                    />
                    <Label
                      htmlFor={`${question.id}-${optIndex}`}
                      className="font-normal cursor-pointer text-gray-700"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {question.type === 'multiple_choice' && question.options && (
            <div className="space-y-3">
              {question.options.map((option, optIndex) => {
                const current = (answers[question.id] as string[]) || []
                return (
                  <div key={optIndex} className="flex items-center space-x-3">
                    <Checkbox
                      id={`${question.id}-${optIndex}`}
                      checked={current.includes(option)}
                      onCheckedChange={(checked) =>
                        handleMultipleChoiceChange(question.id, option, checked as boolean)
                      }
                      className="text-blue-500"
                    />
                    <Label
                      htmlFor={`${question.id}-${optIndex}`}
                      className="font-normal cursor-pointer text-gray-700"
                    >
                      {option}
                    </Label>
                  </div>
                )
              })}
            </div>
          )}

          {question.type === 'text' && (
            <Textarea
              value={(answers[question.id] as string) || ''}
              onChange={(e) => handleTextChange(question.id, e.target.value)}
              placeholder="回答を入力してください"
              rows={4}
              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
          )}
        </div>
      ))}

      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={isLoading}
          size="lg"
          className="bg-blue-500 hover:bg-blue-600"
        >
          {isLoading ? '送信中...' : '回答を送信'}
        </Button>
      </div>
    </div>
  )
}
