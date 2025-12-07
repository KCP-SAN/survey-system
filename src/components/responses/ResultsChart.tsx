'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface ResultsChartProps {
  data: { name: string; value: number }[]
}

const COLORS = ['#2563eb', '#16a34a', '#ea580c', '#9333ea', '#06b6d4', '#f59e0b', '#ec4899', '#6366f1']

export function ResultsChart({ data }: ResultsChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0)

  if (total === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        回答がありません
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => [`${value}件`, '回答数']} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
