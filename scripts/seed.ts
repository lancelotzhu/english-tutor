import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { scryptSync, randomBytes } from 'node:crypto'
import path from 'node:path'

import * as schema from '../src/lib/db/schema'

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'english-tutor.db')

const sqlite = new Database(DB_PATH)
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

const db = drizzle(sqlite, { schema })

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

async function seed() {
  console.log('Seeding database...')

  const existingUsers = db.select().from(schema.users).all()
  if (existingUsers.length > 0) {
    console.log('Database already seeded, skipping.')
    return
  }

  db.insert(schema.users)
    .values([
      {
        username: 'teacher',
        passwordHash: hashPassword('teacher123'),
        role: 'teacher',
        gradeLevel: 8,
        vocabLevel: 3000,
      },
      {
        username: 'student',
        passwordHash: hashPassword('student123'),
        role: 'student',
        gradeLevel: 8,
        vocabLevel: 3000,
      },
    ])
    .run()

  console.log('Seeded: teacher (teacher/teacher123), student (student/student123)')
}

seed()
sqlite.close()
