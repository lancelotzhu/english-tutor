import 'server-only'

import { scryptSync, timingSafeEqual } from 'node:crypto'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'

import { db, schema } from '@/lib/db'
import { getSession } from './session'

export { createSession, deleteSession, getSession } from './session'

export function verifyPassword(password: string, hash: string): boolean {
  const [salt, storedHash] = hash.split(':')
  const derivedHash = scryptSync(password, salt, 64).toString('hex')
  return timingSafeEqual(Buffer.from(storedHash, 'hex'), Buffer.from(derivedHash, 'hex'))
}

export async function authenticate(username: string, password: string) {
  const user = db
    .select()
    .from(schema.users)
    .where(eq(schema.users.username, username))
    .get()

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null
  }

  return { id: user.id, username: user.username, role: user.role }
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) redirect('/login')
  return session
}

export async function requireRole(role: 'student' | 'teacher') {
  const session = await requireAuth()
  if (session.role !== role) redirect('/')
  return session
}
