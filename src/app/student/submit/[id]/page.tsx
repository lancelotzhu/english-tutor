'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function SubmitPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return

    setUploading(true)
    setError('')

    try {
      const { id } = await params
      const formData = new FormData()
      formData.append('image', file)
      formData.append('quizId', id)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || '上传失败')
      }

      const { submissionId } = await res.json()
      router.push(`/result/${submissionId || id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '上传失败')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">上传答案</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          拍照上传手写答案，AI 自动批改
        </p>
      </div>
      <Card className="shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          <div className="space-y-2">
            <Label htmlFor="image">选择照片</Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          {file && (
            <div className="overflow-hidden rounded-lg border">
              <img
                src={URL.createObjectURL(file)}
                alt="预览"
                className="bg-muted/30 max-h-72 w-full object-contain"
              />
            </div>
          )}
          {error && (
            <div className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
              {error}
            </div>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={!file || uploading}
          >
            {uploading ? '批改中...' : '提交批改'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
