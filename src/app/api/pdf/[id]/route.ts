import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { eq } from 'drizzle-orm'

import { getSession } from '@/lib/auth'
import { db, schema } from '@/lib/db'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const quiz = db.select().from(schema.quizzes).where(eq(schema.quizzes.id, parseInt(id))).get()

  if (!quiz || quiz.userId !== session.userId) {
    return NextResponse.json({ error: '试卷不存在' }, { status: 404 })
  }

  if (!quiz.pdfPath) {
    return NextResponse.json({ error: 'PDF未生成' }, { status: 404 })
  }

  const fullPath = path.join(process.cwd(), quiz.pdfPath)
  const buffer = await readFile(fullPath)

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="quiz-${id}.pdf"`,
    },
  })
}
