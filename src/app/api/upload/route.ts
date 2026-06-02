import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

import { getSession } from '@/lib/auth'
import { gradeSubmission } from '@/lib/ai/grading'

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const formData = await request.formData()
  const image = formData.get('image') as File | null
  const quizId = formData.get('quizId') as string | null

  if (!image || !quizId) {
    return NextResponse.json({ error: '缺少图片或试卷ID' }, { status: 400 })
  }

  const uploadDir = path.join(process.cwd(), 'data', 'uploads')
  await mkdir(uploadDir, { recursive: true })

  const ext = image.name.split('.').pop() || 'jpg'
  const filename = `${Date.now()}-${session.userId}.${ext}`
  const filePath = path.join(uploadDir, filename)

  const buffer = Buffer.from(await image.arrayBuffer())
  await writeFile(filePath, buffer)

  const imagePath = `data/uploads/${filename}`

  const result = await gradeSubmission(parseInt(quizId), session.userId, imagePath)

  return NextResponse.json({
    score: result.score,
    totalQuestions: result.totalQuestions,
    details: result.details,
  })
}
