import { eq, desc, gte, and } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default async function TeacherDashboard() {
  const student = db
    .select()
    .from(schema.users)
    .where(eq(schema.users.role, 'student'))
    .get()

  if (!student) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">未找到学生账号</p>
      </div>
    )
  }

  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)

  const weekSubmissions = db
    .select()
    .from(schema.submissions)
    .where(
      and(
        eq(schema.submissions.userId, student.id),
        gte(schema.submissions.submittedAt, weekStart),
      ),
    )
    .all()

  const pendingQuizzes = db
    .select()
    .from(schema.quizzes)
    .where(
      and(
        eq(schema.quizzes.userId, student.id),
        eq(schema.quizzes.isCompleted, false),
      ),
    )
    .all()

  const recentMistakes = db
    .select()
    .from(schema.mistakes)
    .where(eq(schema.mistakes.userId, student.id))
    .orderBy(desc(schema.mistakes.createdAt))
    .limit(5)
    .all()

  const avgScore = weekSubmissions.length
    ? Math.round(
        weekSubmissions.reduce((s, sub) => s + (sub.score || 0), 0) /
          weekSubmissions.length,
      )
    : 0

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">教师面板</h1>
        <p className="text-muted-foreground mt-1 text-sm">学生学习情况概览</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="px-5 py-4 shadow-sm">
          <p className="text-muted-foreground text-sm">本周提交</p>
          <p className="text-primary mt-1 text-2xl font-semibold">
            {weekSubmissions.length}
          </p>
        </Card>
        <Card className="px-5 py-4 shadow-sm">
          <p className="text-muted-foreground text-sm">平均分</p>
          <p className="text-primary mt-1 text-2xl font-semibold">{avgScore}</p>
        </Card>
        <Card className="px-5 py-4 shadow-sm">
          <p className="text-muted-foreground text-sm">待完成</p>
          <p className="text-primary mt-1 text-2xl font-semibold">
            {pendingQuizzes.length}
          </p>
        </Card>
      </div>

      <Card className="shadow-sm">
        <div className="flex items-center justify-between px-6 pt-5">
          <h2 className="text-base font-medium">近期错题</h2>
          <Link
            href="/teacher/mistakes"
            className={buttonVariants({ size: 'sm', variant: 'outline' })}
          >
            管理错题库
          </Link>
        </div>
        <div className="px-6 pt-3 pb-5">
          {recentMistakes.length > 0 ? (
            <div className="divide-y">
              {recentMistakes.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {m.source === 'daily_practice' ? '日常' : m.source}
                    </Badge>
                    <span className="text-sm">
                      {(m.weaknessTags as string[] | null)?.join(', ') ||
                        '未分析'}
                    </span>
                  </div>
                  <span className="text-muted-foreground text-xs">
                    {m.createdAt.toLocaleDateString('zh-CN')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground py-4 text-center text-sm">
              暂无错题
            </p>
          )}
        </div>
      </Card>

      <div className="flex gap-3">
        <Link href="/teacher/reports" className={buttonVariants()}>
          查看周报
        </Link>
        <Link
          href="/teacher/settings"
          className={buttonVariants({ variant: 'outline' })}
        >
          设置
        </Link>
      </div>
    </div>
  )
}
