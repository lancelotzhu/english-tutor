import Link from 'next/link'

import { logout } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'

const STUDENT_NAV = [
  { href: '/student/dashboard', label: '首页' },
  { href: '/student/history', label: '历史记录' },
]

const TEACHER_NAV = [
  { href: '/teacher/dashboard', label: '首页' },
  { href: '/teacher/mistakes', label: '错题库' },
  { href: '/teacher/reports', label: '周报' },
  { href: '/teacher/settings', label: '设置' },
]

export function AppHeader({ username, role }: { username: string; role: 'student' | 'teacher' }) {
  const nav = role === 'teacher' ? TEACHER_NAV : STUDENT_NAV

  return (
    <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link href={role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard'} className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              AI
            </div>
            <span className="text-base font-semibold tracking-tight">英语导师</span>
          </Link>
          <nav className="flex items-center gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{username}</span>
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              退出
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
