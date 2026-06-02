import { sqliteTable, text, integer, real, blob } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['student', 'teacher'] }).notNull(),
  gradeLevel: integer('grade_level').notNull().default(8),
  vocabLevel: integer('vocab_level').notNull().default(3000),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const quizzes = sqliteTable('quizzes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id),
  quizType: text('quiz_type', {
    enum: ['cloze', 'grammar_fill', 'initial_letter', 'reading', 'phrase_selection'],
  }).notNull(),
  difficultyLevel: integer('difficulty_level').notNull().default(1),
  content: text('content', { mode: 'json' }).notNull(),
  answers: text('answers', { mode: 'json' }).notNull(),
  pdfPath: text('pdf_path'),
  generatedAt: integer('generated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  isCompleted: integer('is_completed', { mode: 'boolean' }).notNull().default(false),
})

export const submissions = sqliteTable('submissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  quizId: integer('quiz_id')
    .notNull()
    .references(() => quizzes.id),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id),
  imagePath: text('image_path'),
  recognizedAnswers: text('recognized_answers', { mode: 'json' }),
  score: integer('score'),
  gradingResult: text('grading_result', { mode: 'json' }),
  submittedAt: integer('submitted_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const weaknesses = sqliteTable('weaknesses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id),
  category: text('category', { enum: ['grammar', 'quiz_type', 'level'] }).notNull(),
  tag: text('tag').notNull(),
  weight: real('weight').notNull().default(1.0),
  lastSeen: integer('last_seen', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  occurrenceCount: integer('occurrence_count').notNull().default(1),
})

export const weeklyReports = sqliteTable('weekly_reports', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id),
  weekStart: text('week_start').notNull(),
  accuracyTrend: text('accuracy_trend', { mode: 'json' }).notNull(),
  weaknessSummary: text('weakness_summary', { mode: 'json' }).notNull(),
  recommendations: text('recommendations', { mode: 'json' }).notNull(),
  generatedAt: integer('generated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const mistakes = sqliteTable('mistakes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id),
  source: text('source', {
    enum: ['daily_practice', 'unit_test', 'midterm', 'final'],
  }).notNull(),
  gradeLevel: integer('grade_level').notNull(),
  quizId: integer('quiz_id').references(() => quizzes.id),
  questionIndex: integer('question_index'),
  content: text('content', { mode: 'json' }).notNull(),
  imagePath: text('image_path'),
  weaknessTags: text('weakness_tags', { mode: 'json' }),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const questionEmbeddings = sqliteTable('question_embeddings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  quizId: integer('quiz_id')
    .notNull()
    .references(() => quizzes.id),
  questionIndex: integer('question_index').notNull(),
  embedding: blob('embedding', { mode: 'buffer' }).notNull(),
  contentHash: text('content_hash').notNull(),
})
