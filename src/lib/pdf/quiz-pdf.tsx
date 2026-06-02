import React from 'react'
import { Document, Page, Text, View } from '@react-pdf/renderer'

import type { QuizType } from '@/lib/ai/prompts'
import { styles } from './styles'

type QuizPDFProps = {
  quizType: QuizType
  content: Record<string, unknown>
  date: string
  studentName: string
}

const QUIZ_TYPE_NAMES: Record<QuizType, string> = {
  cloze: '完形填空',
  grammar_fill: '语法填空',
  initial_letter: '首字母填空',
  reading: '阅读理解',
  phrase_selection: '选词组填空',
}

function ClozeLayout({ content }: { content: Record<string, unknown> }) {
  const passage = content.passage as string
  const questions = content.questions as Array<{ index: number; options: string[] }>

  return (
    <>
      <View style={styles.passage}>
        <Text>{passage}</Text>
      </View>
      <View style={styles.questionsSection}>
        {questions.map((q) => (
          <View key={q.index} style={styles.question}>
            <Text style={styles.questionNumber}>{q.index}.</Text>
            <View style={styles.options}>
              {q.options.map((opt, i) => (
                <Text key={i} style={styles.option}>
                  {opt}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </>
  )
}

function GrammarFillLayout({ content }: { content: Record<string, unknown> }) {
  const passage = content.passage as string

  return (
    <View style={styles.passage}>
      <Text style={{ lineHeight: 2.2 }}>{passage}</Text>
    </View>
  )
}

function InitialLetterLayout({ content }: { content: Record<string, unknown> }) {
  const passage = content.passage as string

  return (
    <View style={styles.passage}>
      <Text style={{ lineHeight: 2.2 }}>{passage}</Text>
    </View>
  )
}

function ReadingLayout({ content }: { content: Record<string, unknown> }) {
  const passage = content.passage as string
  const questions = content.questions as Array<{
    index: number
    question: string
    options: string[]
  }>

  return (
    <>
      <View style={styles.passage}>
        <Text>{passage}</Text>
      </View>
      <View style={styles.questionsSection}>
        {questions.map((q) => (
          <View key={q.index} style={styles.question}>
            <Text>
              <Text style={styles.questionNumber}>{q.index}. </Text>
              {q.question}
            </Text>
            <View style={styles.options}>
              {q.options.map((opt, i) => (
                <Text key={i} style={styles.option}>
                  {opt}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </>
  )
}

function PhraseSelectionLayout({ content }: { content: Record<string, unknown> }) {
  const phrases = content.phrases as string[]
  const passage = content.passage as string

  return (
    <>
      <View style={styles.phraseBox}>
        <View style={styles.phraseList}>
          {phrases.map((phrase, i) => (
            <Text key={i} style={styles.phraseItem}>
              {phrase}
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.passage}>
        <Text style={{ lineHeight: 2.2 }}>{passage}</Text>
      </View>
    </>
  )
}

const LAYOUT_MAP: Record<QuizType, React.FC<{ content: Record<string, unknown> }>> = {
  cloze: ClozeLayout,
  grammar_fill: GrammarFillLayout,
  initial_letter: InitialLetterLayout,
  reading: ReadingLayout,
  phrase_selection: PhraseSelectionLayout,
}

export function QuizPDF({ quizType, content, date, studentName }: QuizPDFProps) {
  const Layout = LAYOUT_MAP[quizType]

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>英语每日练习 - {QUIZ_TYPE_NAMES[quizType]}</Text>
          <Text style={styles.subtitle}>
            姓名：{studentName}　　日期：{date}　　时间：15-20分钟
          </Text>
        </View>
        <Layout content={content} />
        <Text style={styles.footer}>AI英语导师 - 每日练习试卷</Text>
      </Page>
    </Document>
  )
}
