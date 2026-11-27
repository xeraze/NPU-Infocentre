interface Env {
  ALLOWED_ORIGIN: string
  DISCORD_WEBHOOK_URL?: string
  QUIZ_ANSWER_KEY?: string
}

interface SubmissionBody {
  name: string
  rank: string
  answers: Record<string, string>
}

interface AnswerKey {
  q1: string
  q2: string
  q3: string
  q4: string
  q5: string
  q6: string
}

interface DiscordField {
  name: string
  value: string
  inline: false
}

interface DiscordEmbed {
  title: string
  description?: string
  color: number
  fields: DiscordField[]
}

const employeeMaxLength = 80
const writtenAnswerMaxLength = 1500
const scenarioAnswerMaxLength = 3000
const requestMaxBytes = 32_000

const choiceQuestionNames: Record<keyof AnswerKey, string> = {
  q1: 'Автопарк НПУ',
  q2: 'Відмінності службових авто',
  q3: 'Реакція на ігнорування спецсигналів',
  q4: 'Використання службового авто',
  q5: 'Дії під час переслідування',
  q6: 'Відступ від ПДР службовим авто',
}

const writtenQuestionIds = ['q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13', 'q15'] as const
const choiceOptions: Record<keyof AnswerKey, readonly string[]> = {
  q1: ['A) Легкові патрульні авто', 'B) Грузовики', 'C) Автобуси'],
  q2: ['A) Вони мають розфарбування та маячки', 'B) Вони швидші за цивільні', 'C) У них більше місць для пасажирів'],
  q3: ['A) Залишити його у спокої', 'B) Розпочати переслідування та передати інформацію диспетчеру', 'C) Відкрити вогонь'],
  q4: ['A) Так', 'B) Ні', 'C) Тільки у корисних для себе'],
  q5: ['A) Їхати на великій швидкості без правил', 'B) Використовувати маячки, координувати дії з іншими екіпажами', 'C) Чекати, поки він сам зупиниться'],
  q6: ['A) Завжди', 'B) Коли ввімкнені проблискові маячки та сирена, і є службова необхідність', 'C) Ніколи'],
}
const requiredAnswerIds = [...Object.keys(choiceQuestionNames), ...writtenQuestionIds]

function isAllowedOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin')
  return Boolean(origin && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN)
}

function corsHeaders(request: Request, env: Env): Headers {
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  })

  if (isAllowedOrigin(request, env)) {
    headers.set('Access-Control-Allow-Origin', request.headers.get('Origin')!)
  }

  return headers
}

function jsonResponse(request: Request, env: Env, body: Record<string, unknown>, status = 200): Response {
  const headers = corsHeaders(request, env)
  headers.set('Content-Type', 'application/json; charset=utf-8')
  headers.set('Cache-Control', 'no-store')
  return new Response(JSON.stringify(body), { status, headers })
}

function readAnswerKey(raw: string | undefined): AnswerKey | null {
  if (!raw) return null

  try {
    const value = JSON.parse(raw) as Partial<AnswerKey>
    const keys: (keyof AnswerKey)[] = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']
    if (Object.keys(value).length !== keys.length) return null
    if (keys.some(key => typeof value[key] !== 'string' || !value[key])) return null
    return value as AnswerKey
  } catch {
    return null
  }
}

function cleanText(value: string): string {
  return value
    .replace(/\u0000/g, '')
    .replace(/@(everyone|here)/gi, '@\u200b$1')
    .trim()
}

function splitField(label: string, value: string): DiscordField[] {
  const parts: string[] = []
  for (let offset = 0; offset < value.length; offset += 1000) {
    parts.push(value.slice(offset, offset + 1000))
  }

  return parts.map((part, index) => ({
    name: parts.length === 1 ? label : `${label} (${index + 1}/${parts.length})`,
    value: part || '—',
    inline: false,
  }))
}

function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = []
  for (let index = 0; index < items.length; index += size) {
    result.push(items.slice(index, index + size))
  }
  return result
}

function isSubmissionBody(value: unknown): value is SubmissionBody {
  if (!value || typeof value !== 'object') return false
  const body = value as Partial<SubmissionBody>
  if (typeof body.name !== 'string' || typeof body.rank !== 'string') return false
  if (!body.answers || typeof body.answers !== 'object' || Array.isArray(body.answers)) return false
  return true
}

function embedCharacterCount(embed: DiscordEmbed): number {
  return (embed.title?.length ?? 0)
    + (embed.description?.length ?? 0)
    + embed.fields.reduce((total, field) => total + field.name.length + field.value.length, 0)
}

function makeDiscordBatches(fields: DiscordField[], name: string, rank: string, score: number): DiscordEmbed[][] {
  const embeds = chunk(fields, 5).map((group, index): DiscordEmbed => ({
    title: index === 0 ? 'Новий іспит НПУ' : 'Продовження відповідей',
    description: index === 0 ? `${name} (${rank}) · Загальний бал: ${score}/6` : undefined,
    color: 0x12395b,
    fields: group,
  }))

  const batches: DiscordEmbed[][] = []
  let current: DiscordEmbed[] = []
  let currentLength = 0

  for (const embed of embeds) {
    const length = embedCharacterCount(embed)
    if (current.length >= 10 || (current.length > 0 && currentLength + length > 5500)) {
      batches.push(current)
      current = []
      currentLength = 0
    }
    current.push(embed)
    currentLength += length
  }

  if (current.length) batches.push(current)
  return batches
}

async function submitResults(request: Request, env: Env): Promise<Response> {
  if (!isAllowedOrigin(request, env)) {
    return jsonResponse(request, env, {
      error: 'ORIGIN_NOT_ALLOWED',
      message: 'Запит надійшов з недозволеного джерела.',
    }, 403)
  }

  if (!env.DISCORD_WEBHOOK_URL || !env.QUIZ_ANSWER_KEY || !env.ALLOWED_ORIGIN) {
    return jsonResponse(request, env, {
      error: 'WORKER_NOT_CONFIGURED',
      message: 'Worker ще не налаштований адміністратором.',
    }, 503)
  }

  const answerKey = readAnswerKey(env.QUIZ_ANSWER_KEY)
  if (!answerKey) {
    return jsonResponse(request, env, {
      error: 'ANSWER_KEY_NOT_CONFIGURED',
      message: 'Ключ перевірки відповідей не налаштований.',
    }, 503)
  }

  const contentLength = Number(request.headers.get('Content-Length') ?? 0)
  if (contentLength > requestMaxBytes) {
    return jsonResponse(request, env, {
      error: 'PAYLOAD_TOO_LARGE',
      message: 'Обсяг відповіді перевищує дозволений.',
    }, 413)
  }

  const rawBody = await request.text()
  if (new TextEncoder().encode(rawBody).byteLength > requestMaxBytes) {
    return jsonResponse(request, env, {
      error: 'PAYLOAD_TOO_LARGE',
      message: 'Обсяг відповіді перевищує дозволений.',
    }, 413)
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return jsonResponse(request, env, {
      error: 'INVALID_JSON',
      message: 'Не вдалося прочитати надіслані дані.',
    }, 400)
  }

  if (!isSubmissionBody(body)) {
    return jsonResponse(request, env, {
      error: 'INVALID_SUBMISSION',
      message: 'Не заповнені дані співробітника або відповіді.',
    }, 400)
  }

  const name = cleanText(body.name)
  const rank = cleanText(body.rank)
  if (!name || !rank || name.length > employeeMaxLength || rank.length > employeeMaxLength) {
    return jsonResponse(request, env, {
      error: 'INVALID_EMPLOYEE',
      message: 'Ім’я та звання мають бути заповнені й не перевищувати 80 символів.',
    }, 400)
  }

  const answerKeys = Object.keys(body.answers)
  if (answerKeys.length !== requiredAnswerIds.length || requiredAnswerIds.some(id => !Object.hasOwn(body.answers, id))) {
    return jsonResponse(request, env, {
      error: 'INVALID_ANSWER_SET',
      message: 'Набір відповідей не відповідає формі тестування.',
    }, 400)
  }

  const answers: Record<string, string> = {}
  for (const id of requiredAnswerIds) {
    const value = body.answers[id]
    const maxLength = id === 'q15' ? scenarioAnswerMaxLength : id.startsWith('q') && Number(id.slice(1)) <= 6 ? 200 : writtenAnswerMaxLength

    if (typeof value !== 'string') {
      return jsonResponse(request, env, {
        error: 'INVALID_ANSWER',
        message: 'Формат однієї з відповідей некоректний.',
      }, 400)
    }

    const answer = cleanText(value)
    if (!answer || answer.length > maxLength) {
      return jsonResponse(request, env, {
        error: 'INVALID_ANSWER_LENGTH',
        message: 'Одна з відповідей порожня або перевищує дозволену довжину.',
      }, 400)
    }
    answers[id] = answer
  }

  const choiceIds = Object.keys(choiceQuestionNames) as (keyof AnswerKey)[]
  for (const id of choiceIds) {
    if (!choiceOptions[id].includes(answers[id]) || !choiceOptions[id].includes(answerKey[id])) {
      return jsonResponse(request, env, {
        error: 'INVALID_CHOICE',
        message: 'Один із варіантів тестової відповіді некоректний.',
      }, 400)
    }
  }

  let score = 0
  const fields: DiscordField[] = []

  for (const id of choiceIds) {
    const answer = answers[id]
    const correct = answer === answerKey[id]
    if (correct) score += 1

    fields.push({
      name: `${id.toUpperCase()} · ${choiceQuestionNames[id]}`,
      value: [
        `Відповідь: ${answer}`,
        `Результат: ${correct ? '✅ Правильно' : '❌ Неправильно'}`,
        `Правильна відповідь: ${answerKey[id]}`,
      ].join('\n'),
      inline: false,
    })
  }

  for (const id of writtenQuestionIds) {
    const displayNumber = id === 'q15' ? 14 : id.slice(1)
    fields.push(...splitField(`Питання ${displayNumber}`, answers[id]))
  }

  const batches = makeDiscordBatches(fields, name, rank, score)
  for (const embeds of batches) {
    let discordResponse: Response
    try {
      discordResponse = await fetch(env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'База Даних ГУНП м. Одеса',
          embeds,
          allowed_mentions: { parse: [] },
        }),
      })
    } catch {
      return jsonResponse(request, env, {
        error: 'DISCORD_CONNECTION_FAILED',
        message: 'Worker не зміг з’єднатися з Discord.',
      }, 502)
    }

    if (!discordResponse.ok) {
      return jsonResponse(request, env, {
        error: 'DISCORD_DELIVERY_FAILED',
        message: 'Discord відхилив відправлення результатів.',
      }, 502)
    }
  }

  return jsonResponse(request, env, { ok: true, score, total: 6 }, 201)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === 'OPTIONS') {
      if (!isAllowedOrigin(request, env)) {
        return jsonResponse(request, env, {
          error: 'ORIGIN_NOT_ALLOWED',
          message: 'Джерело запиту не дозволено.',
        }, 403)
      }
      return new Response(null, { status: 204, headers: corsHeaders(request, env) })
    }

    if (url.pathname === '/health' && request.method === 'GET') {
      return jsonResponse(request, env, {
        ok: true,
        configured: Boolean(env.ALLOWED_ORIGIN && env.DISCORD_WEBHOOK_URL && readAnswerKey(env.QUIZ_ANSWER_KEY)),
      })
    }

    if (url.pathname !== '/api/submissions' || request.method !== 'POST') {
      return jsonResponse(request, env, {
        error: 'NOT_FOUND',
        message: 'Маршрут не знайдено.',
      }, 404)
    }

    return submitResults(request, env)
  },
}
