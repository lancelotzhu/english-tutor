import 'server-only'

import { renderToBuffer } from '@react-pdf/renderer'
import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import React from 'react'

import { QuizPDF } from './quiz-pdf'
import type { QuizType } from '@/lib/ai/prompts'

export async function generateQuizPDF(params: {
  quizType: QuizType
  content: Record<string, unknown>
  date: string
  studentName: string
  quizId: number
}): Promise<string> {
  const { quizType, content, date, studentName, quizId } = params

  const element = React.createElement(QuizPDF, { quizType, content, date, studentName })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const buffer = await renderToBuffer(element as any)

  const dir = path.join(process.cwd(), 'data', 'pdfs')
  await mkdir(dir, { recursive: true })

  const filename = `quiz-${quizId}-${date}.pdf`
  const filePath = path.join(dir, filename)
  await writeFile(filePath, buffer)

  return `data/pdfs/${filename}`
}
