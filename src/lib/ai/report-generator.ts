import 'server-only'

import { eq, and, gte, desc } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { chatCompletionJSON } from './client'

type WeeklyReportData = {
  summary: string
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
  nextWeekFocus: string[]
}

export async function generateWeeklyReport(userId: number) {
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)

  const submissions = db
    .select()
    .from(schema.submissions)
    .where(and(eq(schema.submissions.userId, userId), gte(schema.submissions.submittedAt, weekStart)))
    .orderBy(desc(schema.submissions.submittedAt))
    .all()

  const mistakes = db
    .select()
    .from(schema.mistakes)
    .where(and(eq(schema.mistakes.userId, userId), gte(schema.mistakes.createdAt, weekStart)))
    .all()

  const weaknesses = db
    .select()
    .from(schema.weaknesses)
    .where(eq(schema.weaknesses.userId, userId))
    .orderBy(desc(schema.weaknesses.weight))
    .limit(10)
    .all()

  const accuracyTrend = submissions.map((s) => ({
    date: s.submittedAt.toISOString().split('T')[0],
    score: s.score || 0,
  }))

  const weeklyData = {
    totalSubmissions: submissions.length,
    averageScore: submissions.length
      ? Math.round(submissions.reduce((sum, s) => sum + (s.score || 0), 0) / submissions.length)
      : 0,
    totalMistakes: mistakes.length,
    topWeaknesses: weaknesses.slice(0, 5).map((w) => w.tag),
    accuracyTrend,
  }

  const aiReport = await chatCompletionJSON<WeeklyReportData>({
    messages: [
      {
        role: 'system',
        content: `你是一位英语教学分析师。根据学生本周的学习数据生成周报建议。
用简洁的中文回复，建议具体且可操作。

返回 JSON 格式：
{
  "summary": "本周学习总结（1-2句话）",
  "strengths": ["表现好的方面"],
  "weaknesses": ["需要加强的方面"],
  "recommendations": ["具体学习建议"],
  "nextWeekFocus": ["下周重点考查方向"]
}`,
      },
      {
        role: 'user',
        content: `本周学习数据：\n${JSON.stringify(weeklyData, null, 2)}`,
      },
    ],
    temperature: 0.6,
  })

  const weekStartStr = weekStart.toISOString().split('T')[0]

  const report = db
    .insert(schema.weeklyReports)
    .values({
      userId,
      weekStart: weekStartStr,
      accuracyTrend,
      weaknessSummary: {
        topWeaknesses: weaknesses.slice(0, 5),
        ...aiReport,
      },
      recommendations: aiReport.recommendations,
    })
    .returning()
    .get()

  return report
}
