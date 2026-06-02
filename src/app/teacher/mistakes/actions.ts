'use server'

import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { revalidatePath } from 'next/cache'

import { db, schema } from '@/lib/db'

export type MistakeUploadState = { error?: string; success?: boolean } | undefined

export async function uploadMistake(
  studentId: number,
  gradeLevel: number,
  _state: MistakeUploadState,
  formData: FormData,
): Promise<MistakeUploadState> {
  const source = formData.get('source') as string
  const content = formData.get('content') as string
  const image = formData.get('image') as File | null

  if (!source || !content) {
    return { error: '请填写考试类型和错题内容' }
  }

  let imagePath: string | undefined

  if (image && image.size > 0) {
    const uploadDir = path.join(process.cwd(), 'data', 'uploads')
    await mkdir(uploadDir, { recursive: true })

    const ext = image.name.split('.').pop() || 'jpg'
    const filename = `mistake-${Date.now()}.${ext}`
    const filePath = path.join(uploadDir, filename)

    const buffer = Buffer.from(await image.arrayBuffer())
    await writeFile(filePath, buffer)
    imagePath = `data/uploads/${filename}`
  }

  db.insert(schema.mistakes)
    .values({
      userId: studentId,
      source: source as 'unit_test' | 'midterm' | 'final',
      gradeLevel,
      content: { text: content },
      imagePath,
      weaknessTags: [],
    })
    .run()

  revalidatePath('/teacher/mistakes')
  return { success: true }
}
