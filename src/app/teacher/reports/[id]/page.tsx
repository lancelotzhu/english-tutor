import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'

import { db, schema } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const report = db
    .select()
    .from(schema.weeklyReports)
    .where(eq(schema.weeklyReports.id, parseInt(id)))
    .get()

  if (!report) notFound()

  const accuracyTrend = report.accuracyTrend as Array<{ date: string; score: number }> | null
  const weaknessSummary = report.weaknessSummary as {
    summary?: string
    weaknesses?: string[]
    strengths?: string[]
  } | null
  const recommendations = report.recommendations as string[] | null

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">周报详情</h1>
        <p className="mt-1 text-sm text-muted-foreground">周起始日：{report.weekStart}</p>
      </div>

      {accuracyTrend && accuracyTrend.length > 0 && (
        <Card className="shadow-sm">
          <div className="px-6 py-5">
            <h2 className="mb-4 text-base font-medium">正确率趋势</h2>
            <div className="space-y-2.5">
              {accuracyTrend.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-20 text-sm text-muted-foreground">{item.date}</span>
                  <div className="h-5 flex-1 overflow-hidden rounded-full bg-muted/50">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-sm font-medium">{item.score}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {weaknessSummary && (
        <Card className="shadow-sm">
          <div className="px-6 py-5">
            <h2 className="mb-3 text-base font-medium">弱项分析</h2>
            {weaknessSummary.summary && (
              <p className="mb-3 text-sm leading-relaxed text-foreground/80">{String(weaknessSummary.summary)}</p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {weaknessSummary.weaknesses?.map((w, i) => (
                <Badge key={i} variant="destructive">
                  {String(w)}
                </Badge>
              ))}
              {weaknessSummary.strengths?.map((s, i) => (
                <Badge key={i} variant="default">
                  {String(s)}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      )}

      {recommendations && recommendations.length > 0 && (
        <Card className="shadow-sm">
          <div className="px-6 py-5">
            <h2 className="mb-3 text-base font-medium">学习建议</h2>
            <ul className="space-y-2 text-sm leading-relaxed text-foreground/80">
              {recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}
    </div>
  )
}
