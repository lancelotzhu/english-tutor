'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { updateSettings, type SettingsState } from './actions'

export default function SettingsPage() {
  const [state, action, pending] = useActionState<SettingsState, FormData>(
    updateSettings,
    undefined,
  )

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">设置</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          配置学生等级和练习计划
        </p>
      </div>

      <Card className="shadow-sm">
        <form action={action} className="space-y-5 px-6 py-5">
          <div className="space-y-2">
            <Label htmlFor="gradeLevel">学生年级</Label>
            <select
              id="gradeLevel"
              name="gradeLevel"
              className="border-input bg-background focus-visible:ring-ring h-9 w-full rounded-md border px-3 text-sm shadow-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              <option value="7">七年级</option>
              <option value="8">八年级</option>
              <option value="9">九年级</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="vocabLevel">词汇基准</Label>
            <Input
              id="vocabLevel"
              name="vocabLevel"
              type="number"
              defaultValue={3000}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="scheduleTime">每日出题时间</Label>
            <Input
              id="scheduleTime"
              name="scheduleTime"
              type="time"
              defaultValue="07:00"
            />
          </div>
          {state?.error && (
            <div className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
              {state.error}
            </div>
          )}
          {state?.success && (
            <div className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              设置已保存
            </div>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? '保存中...' : '保存设置'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
