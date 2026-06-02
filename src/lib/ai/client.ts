import 'server-only'

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string | Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }>
}

export type ChatCompletionOptions = {
  messages: ChatMessage[]
  temperature?: number
  maxTokens?: number
  responseFormat?: { type: 'json_object' }
}

const config = {
  baseUrl: process.env.AI_BASE_URL || 'http://localhost:11434/v1',
  model: process.env.AI_MODEL || 'qwen3.5:9b',
  apiKey: process.env.AI_API_KEY || 'ollama',
}

export async function chatCompletion(options: ChatCompletionOptions): Promise<string> {
  const { messages, temperature = 0.7, maxTokens = 4096, responseFormat } = options

  const body: Record<string, unknown> = {
    model: config.model,
    messages,
    temperature,
    max_tokens: maxTokens,
  }

  if (responseFormat) {
    body.response_format = responseFormat
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`AI API error (${response.status}): ${error}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

export async function chatCompletionJSON<T>(options: ChatCompletionOptions): Promise<T> {
  const result = await chatCompletion({
    ...options,
    responseFormat: { type: 'json_object' },
  })
  return JSON.parse(result) as T
}
