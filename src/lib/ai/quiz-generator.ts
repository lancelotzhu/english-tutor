import 'server-only'

import { eq, desc } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { chatCompletionJSON } from './client'
import { QUIZ_PROMPTS, type QuizType, type WeaknessInfo } from './prompts'

const QUIZ_TYPE_ROTATION: QuizType[] = [
  'cloze',
  'grammar_fill',
  'initial_letter',
  'reading',
  'phrase_selection',
]

export function getTodayQuizType(dayOffset = 0): QuizType {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000,
  )
  return QUIZ_TYPE_ROTATION[(dayOfYear + dayOffset) % QUIZ_TYPE_ROTATION.length]
}

async function getUserWeaknesses(userId: number): Promise<WeaknessInfo> {
  const weaknesses = db
    .select()
    .from(schema.weaknesses)
    .where(eq(schema.weaknesses.userId, userId))
    .orderBy(desc(schema.weaknesses.weight))
    .limit(5)
    .all()

  const recentMistakes = db
    .select()
    .from(schema.mistakes)
    .where(eq(schema.mistakes.userId, userId))
    .orderBy(desc(schema.mistakes.createdAt))
    .limit(5)
    .all()

  return {
    tags: weaknesses.map((w) => w.tag),
    recentMistakes: recentMistakes
      .map((m) => {
        const content = m.weaknessTags as string[] | null
        return content ? content.join(', ') : ''
      })
      .filter(Boolean),
  }
}

function calculateDifficulty(userId: number): number {
  const recentSubmissions = db
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.userId, userId))
    .orderBy(desc(schema.submissions.submittedAt))
    .limit(10)
    .all()

  if (recentSubmissions.length === 0) return 2

  const avgScore =
    recentSubmissions.reduce((sum, s) => sum + (s.score || 0), 0) / recentSubmissions.length

  if (avgScore >= 85) return Math.min(5, 3)
  if (avgScore >= 70) return 2
  if (avgScore >= 60) return 2
  return 1
}

export async function generateQuiz(userId: number, quizType?: QuizType) {
  const type = quizType || getTodayQuizType()
  const user = db.select().from(schema.users).where(eq(schema.users.id, userId)).get()

  if (!user) throw new Error('User not found')

  const weaknesses = await getUserWeaknesses(userId)
  const difficultyLevel = calculateDifficulty(userId)

  const prompt = QUIZ_PROMPTS[type]({
    gradeLevel: user.gradeLevel,
    difficultyLevel,
    weaknesses,
    vocabLevel: user.vocabLevel,
  })

  const content = await chatCompletionJSON<Record<string, unknown>>({
    messages: [
      { role: 'system', content: prompt },
      { role: 'user', content: '请生成练习题。' },
    ],
    temperature: 0.8,
  })

  const answers = (content.questions as Array<{ answer: string }>).map((q) => q.answer)

  const quiz = db
    .insert(schema.quizzes)
    .values({
      userId,
      quizType: type,
      difficultyLevel,
      content: content as unknown as Record<string, unknown>,
      answers,
      isCompleted: false,
    })
    .returning()
    .get()

  return quiz
}
