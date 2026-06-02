import 'server-only'

import cron from 'node-cron'
import { eq } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { generateQuiz } from '@/lib/ai/quiz-generator'
import { generateQuizPDF } from '@/lib/pdf'
import { generateWeeklyReport } from '@/lib/ai/report-generator'

let initialized = false

export function initScheduler() {
  if (initialized) return
  initialized = true

  const dailyTime = process.env.DAILY_QUIZ_TIME || '0 7 * * *'

  cron.schedule(dailyTime, async () => {
    console.log('[Scheduler] Generating daily quiz...')
    try {
      const student = db
        .select()
        .from(schema.users)
        .where(eq(schema.users.role, 'student'))
        .get()

      if (!student) return

      const quiz = await generateQuiz(student.id)

      const pdfPath = await generateQuizPDF({
        quizType: quiz.quizType,
        content: quiz.content as Record<string, unknown>,
        date: new Date().toISOString().split('T')[0],
        studentName: student.username,
        quizId: quiz.id,
      })

      db.update(schema.quizzes).set({ pdfPath }).where(eq(schema.quizzes.id, quiz.id)).run()

      console.log(`[Scheduler] Quiz #${quiz.id} generated with PDF`)
    } catch (err) {
      console.error('[Scheduler] Daily quiz generation failed:', err)
    }
  })

  cron.schedule('0 20 * * 0', async () => {
    console.log('[Scheduler] Generating weekly report...')
    try {
      const student = db
        .select()
        .from(schema.users)
        .where(eq(schema.users.role, 'student'))
        .get()

      if (!student) return

      const report = await generateWeeklyReport(student.id)
      console.log(`[Scheduler] Weekly report #${report.id} generated`)
    } catch (err) {
      console.error('[Scheduler] Weekly report generation failed:', err)
    }
  })

  console.log('[Scheduler] Initialized - daily quiz at', dailyTime, ', weekly report on Sundays 20:00')
}
