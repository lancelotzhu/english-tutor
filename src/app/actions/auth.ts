'use server'

import { redirect } from 'next/navigation'

import { authenticate, createSession, deleteSession } from '@/lib/auth'

export type LoginState = { error?: string } | undefined

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const username = formData.get('username') as string
  const password = formData.get('password') as string

  if (!username || !password) {
    return { error: '请输入用户名和密码' }
  }

  const user = await authenticate(username, password)
  if (!user) {
    return { error: '用户名或密码错误' }
  }

  await createSession(user.id, user.role)
  redirect(user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}
