'use client'

import { useActionState } from 'react'

import { login, type LoginState } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'

export default function LoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined)

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-b from-primary/5 to-background p-4">
      <Card className="w-full max-w-sm shadow-lg">
        <div className="px-8 pt-8 pb-2 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow-md">
            AI
          </div>
          <h1 className="text-xl font-semibold tracking-tight">AI 英语导师</h1>
          <p className="mt-1 text-sm text-muted-foreground">每日练习，持续进步</p>
        </div>
        <div className="px-8 pb-8">
          <form action={action} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">用户名</Label>
              <Input id="username" name="username" required autoComplete="username" placeholder="请输入用户名" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="请输入密码"
              />
            </div>
            {state?.error && (
              <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {state.error}
              </div>
            )}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? '登录中...' : '登录'}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
