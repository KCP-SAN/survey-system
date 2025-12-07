'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import type { Profile } from '@/types'

interface UserSelectorProps {
  users: Profile[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
  label: string
}

export function UserSelector({ users, selectedIds, onChange, label }: UserSelectorProps) {
  const handleToggle = (userId: string) => {
    if (selectedIds.includes(userId)) {
      onChange(selectedIds.filter((id) => id !== userId))
    } else {
      onChange([...selectedIds, userId])
    }
  }

  const handleSelectAll = () => {
    if (selectedIds.length === users.length) {
      onChange([])
    } else {
      onChange(users.map((u) => u.id))
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <button
          type="button"
          onClick={handleSelectAll}
          className="text-sm text-blue-600 hover:underline"
        >
          {selectedIds.length === users.length ? 'すべて解除' : 'すべて選択'}
        </button>
      </div>
      <div className="border rounded-md p-3 max-h-48 overflow-y-auto">
        {users.length === 0 ? (
          <p className="text-sm text-gray-500">ユーザーがいません</p>
        ) : (
          <div className="space-y-2">
            {users.map((user) => (
              <div key={user.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`user-${user.id}`}
                  checked={selectedIds.includes(user.id)}
                  onCheckedChange={() => handleToggle(user.id)}
                />
                <Label htmlFor={`user-${user.id}`} className="text-sm font-normal cursor-pointer">
                  {user.name} ({user.email})
                </Label>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="text-sm text-gray-500">
        {selectedIds.length}人を選択中
      </p>
    </div>
  )
}
