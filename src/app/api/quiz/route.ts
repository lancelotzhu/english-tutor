import { NextResponse } from 'next/server'

import { getSession } from '@/lib/auth'
import { generateQuiz } from '@/lib/ai/quiz-generator'
import { generateQuizPDF } from '@/lib/pdf'
import { db, schema } from '@/lib/db'
import { eq } from 'drizzle-orm'

export async function POST() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const quiz = await generateQuiz(session.userId)

  const user = db.select().from(schema.users).where(eq(schema.users.id, session.userId)).get()

  const pdfPath = await generateQuizPDF({
    quizType: quiz.quizType,
    content: quiz.content as Record<string, unknown>,
    date: new Date().toISOString().split('T')[0],
    studentName: user?.username || 'student',
    quizId: quiz.id,
  })

  db.update(schema.quizzes).set({ pdfPath }).where(eq(schema.quizzes.id, quiz.id)).run()

  return NextResponse.json({ quizId: quiz.id })
}
