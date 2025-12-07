'use client'

import { Button } from '@/components/ui/button'

interface CSVExportButtonProps {
  csvData: string
  filename: string
}

export function CSVExportButton({ csvData, filename }: CSVExportButtonProps) {
  const handleExport = () => {
    const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <Button type="button" variant="outline" onClick={handleExport}>
      CSVでエクスポート
    </Button>
  )
}
