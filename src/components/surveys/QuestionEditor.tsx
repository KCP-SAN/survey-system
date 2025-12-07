'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import type { QuestionType } from '@/types'

interface Question {
  id: string
  type: QuestionType
  title: string
  options: string[]
  required: boolean
}

interface QuestionEditorProps {
  question: Question
  index: number
  onUpdate: (question: Question) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  isFirst: boolean
  isLast: boolean
}

export function QuestionEditor({
  question,
  index,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: QuestionEditorProps) {
  const handleTypeChange = (type: QuestionType) => {
    onUpdate({
      ...question,
      type,
      options: type === 'text' ? [] : question.options.length > 0 ? question.options : [''],
    })
  }

  const handleTitleChange = (title: string) => {
    onUpdate({ ...question, title })
  }

  const handleOptionChange = (optionIndex: number, value: string) => {
    const newOptions = [...question.options]
    newOptions[optionIndex] = value
    onUpdate({ ...question, options: newOptions })
  }

  const handleAddOption = () => {
    onUpdate({ ...question, options: [...question.options, ''] })
  }

  const handleRemoveOption = (optionIndex: number) => {
    const newOptions = question.options.filter((_, i) => i !== optionIndex)
    onUpdate({ ...question, options: newOptions })
  }

  const handleRequiredChange = (required: boolean) => {
    onUpdate({ ...question, required })
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-500">質問 {index + 1}</span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onMoveUp}
              disabled={isFirst}
            >
              ↑
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onMoveDown}
              disabled={isLast}
            >
              ↓
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="text-red-600 hover:text-red-700"
            >
              削除
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>質問タイプ</Label>
            <Select value={question.type} onValueChange={handleTypeChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single_choice">単一選択</SelectItem>
                <SelectItem value="multiple_choice">複数選択</SelectItem>
                <SelectItem value="text">記述式</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={`required-${question.id}`}
                checked={question.required}
                onCheckedChange={handleRequiredChange}
              />
              <Label htmlFor={`required-${question.id}`}>必須回答</Label>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label>質問文</Label>
          <Input
            value={question.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="質問を入力してください"
          />
        </div>

        {question.type !== 'text' && (
          <div className="space-y-2">
            <Label>選択肢</Label>
            <div className="space-y-2">
              {question.options.map((option, optionIndex) => (
                <div key={optionIndex} className="flex items-center gap-2">
                  <Input
                    value={option}
                    onChange={(e) => handleOptionChange(optionIndex, e.target.value)}
                    placeholder={`選択肢 ${optionIndex + 1}`}
                  />
                  {question.options.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveOption(optionIndex)}
                    >
                      ×
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddOption}
            >
              選択肢を追加
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
