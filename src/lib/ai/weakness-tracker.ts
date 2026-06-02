import 'server-only'

import { eq, and, desc } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { chatCompletionJSON } from './client'

type WeaknessAnalysis = {
  tags: Array<{ category: 'grammar' | 'quiz_type' | 'level'; tag: string }>
}

export async function analyzeMistakeWeakness(mistakeId: number) {
  const mistake = db.select().from(schema.mistakes).where(eq(schema.mistakes.id, mistakeId)).get()
  if (!mistake) return

  const content = mistake.content as { question?: unknown; explanation?: string }

  const analysis = await chatCompletionJSON<WeaknessAnalysis>({
    messages: [
      {
        role: 'system',
        content: `分析这道错题涉及的知识点。返回 JSON 格式：
{"tags": [{"category": "grammar|quiz_type|level", "tag": "具体知识点标签"}]}

category 说明：
- grammar: 语法知识点（如"现在完成时"、"定语从句"、"固定搭配"等）
- quiz_type: 题型相关能力（如"完形填空推断能力"、"阅读理解主旨概括"等）
- level: 难度等级标注（如"初二上册"、"中考"等）

每道题返回1-3个标签。`,
      },
      {
        role: 'user',
        content: JSON.stringify(content),
      },
    ],
    temperature: 0.3,
  })

  db.update(schema.mistakes)
    .set({ weaknessTags: analysis.tags.map((t) => `${t.category}:${t.tag}`) })
    .where(eq(schema.mistakes.id, mistakeId))
    .run()

  for (const { category, tag } of analysis.tags) {
    const existing = db
      .select()
      .from(schema.weaknesses)
      .where(
        and(
          eq(schema.weaknesses.userId, mistake.userId),
          eq(schema.weaknesses.category, category),
          eq(schema.weaknesses.tag, tag),
        ),
      )
      .get()

    if (existing) {
      db.update(schema.weaknesses)
        .set({
          weight: existing.weight + 1,
          occurrenceCount: existing.occurrenceCount + 1,
          lastSeen: new Date(),
        })
        .where(eq(schema.weaknesses.id, existing.id))
        .run()
    } else {
      db.insert(schema.weaknesses)
        .values({
          userId: mistake.userId,
          category,
          tag,
          weight: 1,
          occurrenceCount: 1,
        })
        .run()
    }
  }
}

export async function getUserWeaknessSummary(userId: number) {
  return db
    .select()
    .from(schema.weaknesses)
    .where(eq(schema.weaknesses.userId, userId))
    .orderBy(desc(schema.weaknesses.weight))
    .all()
}
