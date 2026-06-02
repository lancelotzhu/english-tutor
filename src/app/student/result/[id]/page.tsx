import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'

import { getSession } from '@/lib/auth'
import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = (await getSession())!

  const submission = db
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.id, parseInt(id)))
    .get()

  if (!submission || submission.userId !== session.userId) notFound()

  const details = submission.gradingResult as Array<{
    index: number
    studentAnswer: string
    correctAnswer: string
    isCorrect: boolean
    explanation: string
  }> | null

  const scoreColor =
    submission.score && submission.score >= 80 ? 'default' : 'destructive'

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">批改结果</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {submission.submittedAt.toLocaleDateString('zh-CN')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-sm">得分</span>
          <Badge variant={scoreColor} className="px-3 py-1 text-base">
            {submission.score}
          </Badge>
        </div>
      </div>

      {details && (
        <div className="space-y-3">
          {details.map((d) => (
            <Card
              key={d.index}
              className={`shadow-sm ${d.isCorrect ? 'border-green-200/80' : 'border-destructive/20'}`}
            >
              <div className="px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">第 {d.index} 题</span>
                  <Badge variant={d.isCorrect ? 'default' : 'destructive'}>
                    {d.isCorrect ? '正确' : '错误'}
                  </Badge>
                </div>
                <div className="mt-3 space-y-1.5 text-sm">
                  <p>
                    <span className="text-muted-foreground">你的答案：</span>
                    <span className="font-medium">
                      {d.studentAnswer || '（未作答）'}
                    </span>
                  </p>
                  {!d.isCorrect && (
                    <>
                      <p>
                        <span className="text-muted-foreground">
                          正确答案：
                        </span>
                        <span className="font-medium text-green-700">
                          {d.correctAnswer}
                        </span>
                      </p>
                      {d.explanation && (
                        <div className="bg-muted/50 text-foreground/80 mt-3 rounded-lg p-3 text-sm leading-relaxed">
                          {d.explanation}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
