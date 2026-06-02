import { eq, desc } from 'drizzle-orm'
import Link from 'next/link'

import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'

export default async function ReportsPage() {
  const student = db
    .select()
    .from(schema.users)
    .where(eq(schema.users.role, 'student'))
    .get()
  if (!student) return <p>未找到学生</p>

  const reports = db
    .select()
    .from(schema.weeklyReports)
    .where(eq(schema.weeklyReports.userId, student.id))
    .orderBy(desc(schema.weeklyReports.generatedAt))
    .all()

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">每周报告</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          学生每周学习情况分析与建议
        </p>
      </div>

      {reports.length > 0 ? (
        <div className="space-y-2">
          {reports.map((report) => (
            <Link key={report.id} href={`/teacher/reports/${report.id}`}>
              <Card className="hover:border-primary/30 hover:bg-primary/[0.02] px-5 py-4 shadow-sm transition-colors">
                <p className="font-medium">第 {report.weekStart} 周报</p>
                <p className="text-muted-foreground mt-0.5 text-sm">
                  生成时间：{report.generatedAt.toLocaleDateString('zh-CN')}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="px-5 py-10 text-center shadow-sm">
          <p className="text-muted-foreground">暂无周报</p>
        </Card>
      )}
    </div>
  )
}
