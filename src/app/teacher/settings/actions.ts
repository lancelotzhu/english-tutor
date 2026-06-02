'use server'

import { eq } from 'drizzle-orm'

import { db, schema } from '@/lib/db'

export type SettingsState = { error?: string; success?: boolean } | undefined

export async function updateSettings(
  _state: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const gradeLevel = parseInt(formData.get('gradeLevel') as string)
  const vocabLevel = parseInt(formData.get('vocabLevel') as string)

  if (isNaN(gradeLevel) || isNaN(vocabLevel)) {
    return { error: '请输入有效数字' }
  }

  const student = db.select().from(schema.users).where(eq(schema.users.role, 'student')).get()
  if (!student) return { error: '未找到学生账号' }

  db.update(schema.users)
    .set({ gradeLevel, vocabLevel })
    .where(eq(schema.users.id, student.id))
    .run()

  return { success: true }
}
