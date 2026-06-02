export type QuizType = 'cloze' | 'grammar_fill' | 'initial_letter' | 'reading' | 'phrase_selection'

export type WeaknessInfo = {
  tags: string[]
  recentMistakes: string[]
}

type PromptParams = {
  gradeLevel: number
  difficultyLevel: number
  weaknesses: WeaknessInfo
  vocabLevel: number
}

const DIFFICULTY_DESC: Record<number, string> = {
  1: '基础（小学高年级至初一水平）',
  2: '中等（初二水平）',
  3: '中等偏上（初三水平）',
  4: '较难（中考水平）',
  5: '拔高（高一预备水平）',
}

function baseContext(params: PromptParams): string {
  return `你是一位经验丰富的中国初中英语教师。
学生当前年级：${params.gradeLevel}年级
词汇量基准：约${params.vocabLevel}词
难度要求：${DIFFICULTY_DESC[params.difficultyLevel] || '中等'}
${params.weaknesses.tags.length > 0 ? `学生弱项：${params.weaknesses.tags.join('、')}` : ''}
${params.weaknesses.recentMistakes.length > 0 ? `近期错题知识点：${params.weaknesses.recentMistakes.join('、')}` : ''}

要求：
- 文章风格参考人教版/English in Mind教材
- 词汇和语法不超出初中范围，可适当拔高至中考水平
- 确保题目有明确唯一的正确答案`
}

export const QUIZ_PROMPTS: Record<QuizType, (params: PromptParams) => string> = {
  cloze: (params) => `${baseContext(params)}

请生成一篇完形填空练习。

格式要求：
- 一篇200-250词的短文，设置10个空
- 每个空提供4个选项(A/B/C/D)
- 文章主题贴近初中生生活

返回 JSON 格式：
{
  "passage": "文章内容，空格用 ___1___ ___2___ 等标记",
  "questions": [
    {"index": 1, "options": ["A. word1", "B. word2", "C. word3", "D. word4"], "answer": "A", "explanation": "解析"}
  ]
}`,

  grammar_fill: (params) => `${baseContext(params)}

请生成一篇语法填空练习。

格式要求：
- 一篇180-220词的短文，设置10个空
- 部分空给出提示词（括号内），部分无提示词
- 考查点包括：时态、语态、词性转换、介词、连词等

返回 JSON 格式：
{
  "passage": "文章内容，空格用 ___1___(hint) 或 ___1___ 标记",
  "questions": [
    {"index": 1, "hint": "提示词或null", "answer": "正确答案", "explanation": "解析"}
  ]
}`,

  initial_letter: (params) => `${baseContext(params)}

请生成一篇首字母填空练习。

格式要求：
- 一篇180-220词的短文，设置10个空
- 每个空给出首字母提示
- 答案为单词完整形式

返回 JSON 格式：
{
  "passage": "文章内容，空格用 ___1___(f) 等标记，括号内为首字母",
  "questions": [
    {"index": 1, "initial": "f", "answer": "friend", "explanation": "解析"}
  ]
}`,

  reading: (params) => `${baseContext(params)}

请生成一篇阅读理解练习。

格式要求：
- 一篇250-350词的文章
- 设置10道选择题（含细节理解、推断、主旨大意、词义猜测）
- 每题4个选项(A/B/C/D)

返回 JSON 格式：
{
  "passage": "文章全文",
  "questions": [
    {"index": 1, "question": "题目", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A", "explanation": "解析"}
  ]
}`,

  phrase_selection: (params) => `${baseContext(params)}

请生成一篇选词组填空练习。

格式要求：
- 提供12个词组/短语（比空多2个作为干扰项）
- 一篇180-220词的短文，设置10个空
- 词组需要适当变形后填入

返回 JSON 格式：
{
  "phrases": ["phrase1", "phrase2", ...],
  "passage": "文章内容，空格用 ___1___ 等标记",
  "questions": [
    {"index": 1, "answer": "filled phrase (变形后)", "originalPhrase": "原始词组", "explanation": "解析"}
  ]
}`,
}
