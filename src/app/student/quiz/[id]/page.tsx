import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'

import { getSession } from '@/lib/auth'
import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'

const QUIZ_TYPE_NAMES: Record<string, string> = {
  cloze: '完形填空',
  grammar_fill: '语法填空',
  initial_letter: '首字母填空',
  reading: '阅读理解',
  phrase_selection: '选词组填空',
}

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = (await getSession())!

  const quiz = db
    .select()
    .from(schema.quizzes)
    .where(eq(schema.quizzes.id, parseInt(id)))
    .get()

  if (!quiz || quiz.userId !== session.userId) notFound()

  const content = quiz.content as {
    passage?: string
    phrases?: string[]
    questions?: Array<{ index: number; question?: string; options?: string[] }>
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{QUIZ_TYPE_NAMES[quiz.quizType]}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {quiz.generatedAt.toLocaleDateString('zh-CN')} · 难度 {quiz.difficultyLevel}
          </p>
        </div>
      </div>

      <Card className="shadow-sm">
        <div className="px-6 py-5">
          {content.passage && (
            <div className="mb-6 whitespace-pre-wrap leading-7 text-foreground/90">
              {String(content.passage)}
            </div>
          )}

          {content.phrases && (
            <div className="mb-5 rounded-lg bg-muted/50 p-4">
              <p className="mb-2 text-sm font-medium text-muted-foreground">词组选项：</p>
              <div className="flex flex-wrap gap-2">
                {(content.phrases as string[]).map((phrase, i) => (
                  <span key={i} className="rounded-md border bg-white px-2.5 py-1 text-sm">
                    {phrase}
                  </span>
                ))}
              </div>
            </div>
          )}

          {content.questions?.map((q, i) => (
            <div key={i} className="border-b py-3.5 last:border-0 last:pb-0">
              <p className="font-medium">
                {q.index || i + 1}. {q.question || ''}
              </p>
              {q.options && (
                <div className="ml-5 mt-2 space-y-1.5">
                  {q.options.map((opt, j) => (
                    <p key={j} className="text-sm text-foreground/80">
                      {opt}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="flex gap-3">
        {quiz.pdfPath && (
          <a href={`/api/pdf/${quiz.id}`} download className={buttonVariants({ variant: 'outline' })}>
            下载 PDF
          </a>
        )}
        {!quiz.isCompleted && (
          <Link href={`/student/submit/${quiz.id}`} className={buttonVariants()}>
            上传答案
          </Link>
        )}
      </div>
    </div>
  )
}
