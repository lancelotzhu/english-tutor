import { eq, desc } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MistakeUploadForm } from './upload-form'

const SOURCE_NAMES: Record<string, string> = {
  daily_practice: '日常练习',
  unit_test: '单元测',
  midterm: '期中测',
  final: '期末测',
}

export default async function MistakesPage() {
  const student = db
    .select()
    .from(schema.users)
    .where(eq(schema.users.role, 'student'))
    .get()
  if (!student) return <p>未找到学生</p>

  const mistakes = db
    .select()
    .from(schema.mistakes)
    .where(eq(schema.mistakes.userId, student.id))
    .orderBy(desc(schema.mistakes.createdAt))
    .limit(50)
    .all()

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">错题库管理</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          管理线上和线下错题，帮助针对性练习
        </p>
      </div>

      <Card className="shadow-sm">
        <div className="px-6 py-5">
          <h2 className="mb-4 text-base font-medium">上传线下错题</h2>
          <MistakeUploadForm
            studentId={student.id}
            gradeLevel={student.gradeLevel}
          />
        </div>
      </Card>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium">全部错题</h2>
          <span className="text-muted-foreground text-sm">
            共 {mistakes.length} 条
          </span>
        </div>
        <div className="space-y-2">
          {mistakes.map((m) => {
            const content = m.content as {
              question?: unknown
              correctAnswer?: string
            } | null
            return (
              <Card key={m.id} className="px-5 py-3.5 shadow-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {SOURCE_NAMES[m.source] || m.source}
                  </Badge>
                  <span className="text-muted-foreground text-xs">
                    {m.createdAt.toLocaleDateString('zh-CN')}
                  </span>
                </div>
                {Array.isArray(m.weaknessTags) && m.weaknessTags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(m.weaknessTags as string[]).map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                {content?.correctAnswer && (
                  <p className="mt-2 text-sm text-green-700">
                    答案：{String(content.correctAnswer)}
                  </p>
                )}
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
