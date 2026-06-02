'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { uploadMistake, type MistakeUploadState } from './actions'

export function MistakeUploadForm({
  studentId,
  gradeLevel,
}: {
  studentId: number
  gradeLevel: number
}) {
  const boundAction = uploadMistake.bind(null, studentId, gradeLevel)
  const [state, action, pending] = useActionState<MistakeUploadState, FormData>(
    boundAction,
    undefined,
  )

  return (
    <form action={action} className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="source">考试类型</Label>
        <select
          id="source"
          name="source"
          className="border-input w-full rounded border p-2 text-sm"
          required
        >
          <option value="unit_test">单元测</option>
          <option value="midterm">期中测</option>
          <option value="final">期末测</option>
        </select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="content">错题内容</Label>
        <textarea
          id="content"
          name="content"
          className="border-input w-full rounded border p-2 text-sm"
          rows={3}
          placeholder="描述错题：题目内容、学生答案、正确答案"
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="image">错题图片（可选）</Label>
        <Input id="image" name="image" type="file" accept="image/*" />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">上传成功</p>}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? '上传中...' : '录入错题'}
      </Button>
    </form>
  )
}
