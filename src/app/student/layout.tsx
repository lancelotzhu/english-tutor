import { eq } from 'drizzle-orm'

import { AppHeader } from '@/components/app-header'
import { requireRole } from '@/lib/auth'
import { db, schema } from '@/lib/db'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole('student')
  const user = db
    .select({ username: schema.users.username })
    .from(schema.users)
    .where(eq(schema.users.id, session.userId))
    .get()

  return (
    <>
      <AppHeader username={user?.username ?? 'student'} role="student" />
      {children}
    </>
  )
}
