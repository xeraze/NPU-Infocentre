import { useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'

type SubmissionState =
  | { type: 'success'; message: string }
  | { type: 'error'; code: string; message: string }
  | null

const workerUrl = import.meta.env.VITE_WORKER_URL?.trim() ?? ''
const submissionTimeout = 15_000

const multipleChoiceQuestions = [
  {
    id: 'q1',
    prompt: 'Які авто найчастіше використовуються в автопарку НПУ?',
    options: [
      'A) Легкові патрульні авто',
      'B) Грузовики',
      'C) Автобуси',
    ],
  },
  {
    id: 'q2',
    prompt: 'Чим службові авто відрізняються від цивільних у грі?',
    options: [
      'A) Вони мають розфарбування та маячки',
      'B) Вони швидші за цивільні',
      'C) У них більше місць для пасажирів',
    ],
  },
  {
    id: 'q3',
    prompt: 'Як діяти, якщо водій ігнорує спецсигнали патрульного авто?',
    options: [
      'A) Залишити його у спокої',
      'B) Розпочати переслідування та передати інформацію диспетчеру',
      'C) Відкрити вогонь',
    ],
  },
  {
    id: 'q4',
    prompt: 'Чи можна використовувати службовий автомобіль для власних цілей у грі?',
    options: [
      'A) Так',
      'B) Ні',
      'C) Тільки у корисних для себе',
    ],
  },
  {
    id: 'q5',
    prompt: 'Як правильно діяти при переслідуванні підозрюваного на авто?',
    options: [
      'A) Їхати на великій швидкості без правил',
      'B) Використовувати маячки, координувати дії з іншими екіпажами',
      'C) Чекати, поки він сам зупиниться',
    ],
  },
  {
    id: 'q6',
    prompt: 'Коли дозволяється порушувати ПДР службовому авто?',
    options: [
      'A) Завжди',
      'B) Коли ввімкнені проблискові маячки та сирена, і є службова необхідність',
      'C) Ніколи',
    ],
  },
] as const

const writtenQuestions = [
  { id: 'q7', prompt: 'Які є правила використання проблискових маячків у патрульних машин?' },
  { id: 'q8', prompt: 'Що робити, якщо під час патрулювання вийшов з ладу службовий автомобіль?' },
  { id: 'q9', prompt: 'Які основні статті законодавства стосуються використання транспорту поліцією?' },
  { id: 'q10', prompt: 'Яка відповідальність гравця, якщо він не зупинився на вимогу поліції?' },
  { id: 'q11', prompt: 'Чи має право поліцейський зупинити авто без видимих порушень?' },
  { id: 'q12', prompt: 'Які правила паркування службового транспорту біля відділку?' },
  { id: 'q13', prompt: 'Які дії поліцейського при ДТП за участю службового авто в грі?' },
] as const

function getWorkerEndpoint(): string {
  return `${workerUrl.replace(/\/+$/, '')}/api/submissions`
}

export default function ExamPage() {
  const [stage, setStage] = useState<'login' | 'exam' | 'success'>('login')
  const [name, setName] = useState('')
  const [rank, setRank] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submission, setSubmission] = useState<SubmissionState>(null)

  function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanName = name.trim()
    const cleanRank = rank.trim()
    if (!cleanName || !cleanRank) return

    setName(cleanName)
    setRank(cleanRank)
    setStage('exam')
    setSubmission(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmission(null)

    if (!workerUrl) {
      setSubmission({
        type: 'error',
        code: '503 · WORKER_URL_NOT_CONFIGURED',
        message: 'Адресу Cloudflare Worker не вказано. Змінна відсутня або порожня. Запит не надсилався.',
      })
      return
    }

    const form = new FormData(event.currentTarget)
    const answers: Record<string, string> = {}

    for (const [key, value] of form.entries()) {
      if (typeof value === 'string') answers[key] = value.trim()
    }

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), submissionTimeout)
    setIsSubmitting(true)

    try {
      const response = await fetch(getWorkerEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, rank, answers }),
        signal: controller.signal,
      })

      const result = await response.json().catch(() => null) as { message?: string; error?: string } | null

      if (!response.ok) {
        setSubmission({
          type: 'error',
          code: `HTTP ${response.status}${result?.error ? ` · ${result.error}` : ''}`,
          message: result?.message ?? 'Worker не зміг прийняти результати.',
        })
        return
      }

      setStage('success')
      setSubmission({ type: 'success', message: 'Результати успішно передано керівництву.' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setSubmission({
          type: 'error',
          code: 'REQUEST_TIMEOUT',
          message: 'Час очікування відповіді Worker вичерпано. Результати не підтверджено. Спробуйте надіслати їх ще раз.',
        })
      } else {
        setSubmission({
          type: 'error',
          code: 'NETWORK_ERROR',
          message: 'Не вдалося з’єднатися з Worker. Перевір адресу сервісу та його доступність.',
        })
      }
    } finally {
      window.clearTimeout(timeout)
      setIsSubmitting(false)
    }
  }

  return (
    <div className="page-content">
      <div className="breadcrumbs">
        <Link to="/">ДОВІДКОВИЙ ЦЕНТР</Link>
        <span className="breadcrumbs__separator">/</span>
        <span>ТЕСТУВАННЯ</span>
      </div>

      <section className="page-heading exam-heading">
        <div>
          <span className="eyebrow">ОЦІНЮВАННЯ ЗНАНЬ</span>
          <h1>Тестування співробітників</h1>
          <p>Перевірка знань та службових правил. Заповніть усі поля перед відправленням результатів.</p>
        </div>
      </section>

      <div className="exam-shell">
        {submission?.type === 'error' && (
          <div className="exam-notice exam-notice--error" role="alert" aria-live="assertive">
            <AlertCircle size={20} aria-hidden="true" />
            <div>
              <strong>Результати не надіслано</strong>
              <p>{submission.message}</p>
              <code>{submission.code}</code>
            </div>
          </div>
        )}

        {stage === 'login' && (
          <section className="exam-panel exam-login-panel">
            <div className="exam-panel__heading">
              <span className="eyebrow">КРОК 1</span>
              <h2>Дані співробітника</h2>
              <p>Вкажіть ім’я та поточне звання.</p>
            </div>
            <form className="exam-form" onSubmit={handleStart}>
              <label className="exam-field">
                <span>Прізвище та ім’я [RP]</span>
                <input
                  autoComplete="name"
                  maxLength={80}
                  onChange={event => setName(event.target.value)}
                  placeholder="Олександр Ксініченко"
                  required
                  value={name}
                />
              </label>
              <label className="exam-field">
                <span>Ваше звання</span>
                <input
                  maxLength={80}
                  onChange={event => setRank(event.target.value)}
                  placeholder="Рядовий"
                  required
                  value={rank}
                />
              </label>
              <button className="exam-submit" type="submit">Розпочати тест</button>
            </form>
          </section>
        )}

        {stage === 'exam' && (
          <form className="exam-panel" onSubmit={handleSubmit}>
            <div className="exam-panel__heading">
              <span className="eyebrow">КРОК 2 · {name} · {rank}</span>
              <h2>Тестові завдання</h2>
              <p>Оберіть один варіант відповіді для кожного питання.</p>
            </div>

            <section className="exam-section" aria-labelledby="choice-questions-title">
              <h3 id="choice-questions-title">I. ТЕСТОВІ ЗАВДАННЯ</h3>
              {multipleChoiceQuestions.map((question, index) => (
                <fieldset className="exam-question" key={question.id}>
                  <legend>{index + 1}. {question.prompt}</legend>
                  <div className="exam-options">
                    {question.options.map(option => (
                      <label className="exam-option" key={option}>
                        <input name={question.id} type="radio" value={option} required />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </section>

            <section className="exam-section" aria-labelledby="written-questions-title">
              <h3 id="written-questions-title">II. РОЗГОРНУТІ ВІДПОВІДІ</h3>
              <div className="exam-written-questions">
                {writtenQuestions.map((question, index) => (
                  <label className="exam-field" key={question.id}>
                    <span>{index + 7}. {question.prompt}</span>
                    <textarea
                      maxLength={1500}
                      name={question.id}
                      placeholder="Напишіть вашу відповідь..."
                      required
                      rows={4}
                    />
                  </label>
                ))}
              </div>
            </section>

            <section className="exam-section" aria-labelledby="scenario-title">
              <h3 id="scenario-title">III. ПСИХОЛОГІЧНЕ ПИТАННЯ (СИТУАЦІЯ)</h3>
              <div className="exam-scenario">
                Ти патрулюєш місто разом із напарником. На перехресті ви помічаєте автомобіль, який рухається з перевищенням швидкості. Ви вмикаєте маячки та подаєте сигнал зупинитися. Водій зупиняється, але одразу починає агресивно кричати: «Чого ви мене зупинили? У мене справи важливіші за вашу поліцію! Ви не маєте права!»
              </div>
              <label className="exam-field">
                <span>14. Ваше завдання: Опишіть перші дії, поведінку з агресором, законні вимоги та звіт про ситуацію:</span>
                <textarea
                  maxLength={3000}
                  name="q15"
                  placeholder="Опишіть свої дії та пояснення у звіті..."
                  required
                  rows={7}
                />
              </label>
            </section>

            <div className="exam-submit-row">
              <Link className="back-link" to="/"> <ArrowLeft size={16} /> На головну</Link>
              <button className="exam-submit" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Відправлення...' : 'Відправити результати керівництву'}
              </button>
            </div>
          </form>
        )}

        {stage === 'success' && (
          <section className="exam-panel exam-success" role="status">
            <CheckCircle2 size={42} aria-hidden="true" />
            <h2>Відповіді відправлено</h2>
            <p>{submission?.type === 'success' ? submission.message : 'Результати успішно передано.'}</p>
            <Link className="back-link" to="/"> <ArrowLeft size={16} /> Повернутися до довідкового центру</Link>
          </section>
        )}
      </div>
    </div>
  )
}
