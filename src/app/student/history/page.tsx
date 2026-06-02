import { eq, desc } from 'drizzle-orm'
import Link from 'next/link'

import { getSession } from '@/lib/auth'
import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const QUIZ_TYPE_NAMES: Record<string, string> = {
  cloze: '完形填空',
  grammar_fill: '语法填空',
  initial_letter: '首字母填空',
  reading: '阅读理解',
  phrase_selection: '选词组填空',
}

export default async function HistoryPage() {
  const session = (await getSession())!

  const quizzes = db
    .select()
    .from(schema.quizzes)
    .where(eq(schema.quizzes.userId, session.userId))
    .orderBy(desc(schema.quizzes.generatedAt))
    .limit(30)
    .all()

  const submissions = db
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.userId, session.userId))
    .orderBy(desc(schema.submissions.submittedAt))
    .all()

  const submissionByQuiz = new Map(submissions.map((s) => [s.quizId, s]))

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">历史记录</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          查看所有练习试卷和成绩
        </p>
      </div>

      {quizzes.length > 0 ? (
        <div className="space-y-2">
          {quizzes.map((quiz) => {
            const sub = submissionByQuiz.get(quiz.id)
            return (
              <Link
                key={quiz.id}
                href={
                  sub ? `/student/result/${sub.id}` : `/student/quiz/${quiz.id}`
                }
              >
                <Card className="hover:border-primary/30 hover:bg-primary/[0.02] flex items-center justify-between px-5 py-4 shadow-sm transition-colors">
                  <div>
                    <p className="font-medium">
                      {QUIZ_TYPE_NAMES[quiz.quizType]}
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-sm">
                      {quiz.generatedAt.toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  {sub ? (
                    <Badge
                      variant={
                        sub.score && sub.score >= 80 ? 'default' : 'destructive'
                      }
                    >
                      {sub.score}分
                    </Badge>
                  ) : (
                    <Badge variant="outline">
                      {quiz.isCompleted ? '已完成' : '待完成'}
                    </Badge>
                  )}
                </Card>
              </Link>
            )
          })}
        </div>
      ) : (
        <Card className="px-5 py-10 text-center shadow-sm">
          <p className="text-muted-foreground">暂无历史记录</p>
        </Card>
      )}
    </div>
  )
}
