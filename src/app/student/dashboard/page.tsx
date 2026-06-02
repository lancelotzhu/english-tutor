import { eq, desc } from 'drizzle-orm'

import { getSession } from '@/lib/auth'
import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

const QUIZ_TYPE_NAMES: Record<string, string> = {
  cloze: '完形填空',
  grammar_fill: '语法填空',
  initial_letter: '首字母填空',
  reading: '阅读理解',
  phrase_selection: '选词组填空',
}

export default async function StudentDashboard() {
  const session = (await getSession())!

  const todayQuiz = db
    .select()
    .from(schema.quizzes)
    .where(eq(schema.quizzes.userId, session.userId))
    .orderBy(desc(schema.quizzes.generatedAt))
    .limit(1)
    .get()

  const recentSubmissions = db
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.userId, session.userId))
    .orderBy(desc(schema.submissions.submittedAt))
    .limit(5)
    .all()

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">每日练习</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          坚持每日练习，稳步提升英语能力
        </p>
      </div>

      {todayQuiz ? (
        <Card className="shadow-sm">
          <div className="flex items-center justify-between px-6 pt-5">
            <div>
              <h2 className="text-base font-medium">今日试卷</h2>
              <p className="text-muted-foreground mt-0.5 text-sm">
                {QUIZ_TYPE_NAMES[todayQuiz.quizType]} · 难度{' '}
                {todayQuiz.difficultyLevel}
              </p>
            </div>
            <Badge variant={todayQuiz.isCompleted ? 'secondary' : 'default'}>
              {todayQuiz.isCompleted ? '已完成' : '待完成'}
            </Badge>
          </div>
          <div className="flex gap-3 px-6 pt-4 pb-5">
            <Link
              href={`/student/quiz/${todayQuiz.id}`}
              className={buttonVariants({ size: 'sm' })}
            >
              查看试卷
            </Link>
            {!todayQuiz.isCompleted && (
              <Link
                href={`/student/submit/${todayQuiz.id}`}
                className={buttonVariants({ size: 'sm', variant: 'outline' })}
              >
                上传答案
              </Link>
            )}
          </div>
        </Card>
      ) : (
        <Card className="px-6 py-10 text-center shadow-sm">
          <p className="text-muted-foreground">今日试卷尚未生成</p>
          <p className="text-muted-foreground mt-1 text-sm">
            系统将在每日定时自动出题
          </p>
        </Card>
      )}

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium">最近成绩</h2>
          <Link
            href="/student/history"
            className="text-primary text-sm hover:underline"
          >
            查看全部
          </Link>
        </div>
        {recentSubmissions.length > 0 ? (
          <div className="space-y-2">
            {recentSubmissions.map((sub) => (
              <Card
                key={sub.id}
                className="flex items-center justify-between px-5 py-3.5 shadow-sm"
              >
                <span className="text-foreground text-sm">
                  {sub.submittedAt.toLocaleDateString('zh-CN')}
                </span>
                <Badge
                  variant={
                    sub.score && sub.score >= 80 ? 'default' : 'destructive'
                  }
                >
                  {sub.score}分
                </Badge>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="px-5 py-8 text-center shadow-sm">
            <p className="text-muted-foreground text-sm">暂无提交记录</p>
          </Card>
        )}
      </div>
    </div>
  )
}
