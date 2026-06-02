import 'server-only'

import { eq } from 'drizzle-orm'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { db, schema } from '@/lib/db'
import { chatCompletion, chatCompletionJSON } from './client'

type GradingResult = {
  recognizedAnswers: string[]
  score: number
  totalQuestions: number
  details: Array<{
    index: number
    studentAnswer: string
    correctAnswer: string
    isCorrect: boolean
    explanation: string
  }>
}

async function recognizeHandwriting(imagePath: string): Promise<string[]> {
  const fullPath = path.join(process.cwd(), imagePath)
  const imageBuffer = await readFile(fullPath)
  const base64 = imageBuffer.toString('base64')
  const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg'

  const result = await chatCompletionJSON<{ answers: string[] }>({
    messages: [
      {
        role: 'system',
        content: `你是一个手写文字识别助手。请识别图片中的英语答案。
图片是学生手写的英语试卷答案。请按顺序识别每道题的答案。

返回 JSON 格式：{"answers": ["答案1", "答案2", ...]}

注意：
- 如果是选择题，只需返回选项字母(A/B/C/D)
- 如果是填空题，返回学生填写的单词或短语
- 无法识别的答案标记为 ""`,
      },
      {
        role: 'user',
        content: [
          { type: 'text', text: '请识别这张试卷图片中的答案。' },
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
        ],
      },
    ],
    temperature: 0.1,
  })

  return result.answers
}

async function generateExplanation(
  question: string,
  studentAnswer: string,
  correctAnswer: string,
): Promise<string> {
  return chatCompletion({
    messages: [
      {
        role: 'system',
        content: `你是一位初中英语老师，请用简洁的中文为学生讲解这道错题。
包含：为什么错、正确答案的语法/词汇知识点、举一反三的建议。控制在100字以内。`,
      },
      {
        role: 'user',
        content: `题目：${question}\n学生答案：${studentAnswer}\n正确答案：${correctAnswer}`,
      },
    ],
    temperature: 0.5,
    maxTokens: 256,
  })
}

export async function gradeSubmission(quizId: number, userId: number, imagePath: string): Promise<GradingResult> {
  const quiz = db.select().from(schema.quizzes).where(eq(schema.quizzes.id, quizId)).get()
  if (!quiz) throw new Error('Quiz not found')

  const recognizedAnswers = await recognizeHandwriting(imagePath)
  const correctAnswers = quiz.answers as string[]
  const content = quiz.content as { questions: Array<{ index: number; explanation?: string; question?: string }> }

  const details = await Promise.all(
    correctAnswers.map(async (correct, i) => {
      const studentAnswer = recognizedAnswers[i] || ''
      const isCorrect =
        studentAnswer.trim().toLowerCase() === correct.trim().toLowerCase()

      let explanation = ''
      if (!isCorrect) {
        const questionText = content.questions[i]?.question || `第${i + 1}题`
        explanation = await generateExplanation(questionText, studentAnswer, correct)
      }

      return {
        index: i + 1,
        studentAnswer,
        correctAnswer: correct,
        isCorrect,
        explanation,
      }
    }),
  )

  const score = Math.round((details.filter((d) => d.isCorrect).length / details.length) * 100)

  db.insert(schema.submissions)
    .values({
      quizId,
      userId,
      imagePath,
      recognizedAnswers,
      score,
      gradingResult: details,
    })
    .run()

  db.update(schema.quizzes).set({ isCompleted: true }).where(eq(schema.quizzes.id, quizId)).run()

  // Record mistakes for incorrect answers
  const incorrectDetails = details.filter((d) => !d.isCorrect)
  if (incorrectDetails.length > 0) {
    const user = db.select().from(schema.users).where(eq(schema.users.id, userId)).get()
    for (const detail of incorrectDetails) {
      db.insert(schema.mistakes)
        .values({
          userId,
          source: 'daily_practice',
          gradeLevel: user?.gradeLevel || 8,
          quizId,
          questionIndex: detail.index,
          content: {
            question: content.questions[detail.index - 1],
            studentAnswer: detail.studentAnswer,
            correctAnswer: detail.correctAnswer,
            explanation: detail.explanation,
          },
          weaknessTags: [],
        })
        .run()
    }
  }

  return {
    recognizedAnswers,
    score,
    totalQuestions: correctAnswers.length,
    details,
  }
}
