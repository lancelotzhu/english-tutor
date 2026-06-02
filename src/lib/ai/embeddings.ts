import 'server-only'

import { createHash } from 'node:crypto'
import { eq } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { chatCompletion } from './client'

export async function generateEmbedding(text: string): Promise<Float32Array> {
  const baseUrl = process.env.AI_BASE_URL || 'http://localhost:11434/v1'
  const apiKey = process.env.AI_API_KEY || 'ollama'

  const response = await fetch(`${baseUrl}/embeddings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.AI_EMBEDDING_MODEL || 'nomic-embed-text',
      input: text,
    }),
  })

  if (!response.ok) {
    throw new Error(`Embedding API error: ${response.status}`)
  }

  const data = await response.json()
  return new Float32Array(data.data[0].embedding)
}

function contentHash(text: string): string {
  return createHash('sha256').update(text).digest('hex').slice(0, 16)
}

export async function storeQuestionEmbedding(quizId: number, questionIndex: number, questionText: string) {
  const hash = contentHash(questionText)

  const existing = db
    .select()
    .from(schema.questionEmbeddings)
    .where(eq(schema.questionEmbeddings.contentHash, hash))
    .get()

  if (existing) return existing

  const embedding = await generateEmbedding(questionText)

  const record = db
    .insert(schema.questionEmbeddings)
    .values({
      quizId,
      questionIndex,
      embedding: Buffer.from(embedding.buffer),
      contentHash: hash,
    })
    .returning()
    .get()

  return record
}

export async function findSimilarQuestions(text: string, limit = 5): Promise<number[]> {
  const embedding = await generateEmbedding(text)

  // sqlite-vec similarity search via raw SQL
  // This will be enhanced when sqlite-vec virtual table is set up
  const allEmbeddings = db.select().from(schema.questionEmbeddings).all()

  const similarities = allEmbeddings.map((record) => {
    const stored = new Float32Array(record.embedding.buffer)
    const similarity = cosineSimilarity(embedding, stored)
    return { id: record.quizId, similarity }
  })

  return similarities
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit)
    .filter((s) => s.similarity > 0.85)
    .map((s) => s.id)
}

function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  if (a.length !== b.length) return 0
  let dot = 0, normA = 0, normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

export async function isDuplicate(questionText: string): Promise<boolean> {
  const similar = await findSimilarQuestions(questionText, 1)
  return similar.length > 0
}
