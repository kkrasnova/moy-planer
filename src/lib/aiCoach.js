import { addDays, addMonths, format } from 'date-fns'
import { expandPlanToTimeline, distributeToCalendar, buildDreamGoalChain } from './strategicTimeline'

/** @typedef {{ title: string, category?: string, targetLevel?: number, deadline?: string, note?: string }} SkillItem */
/** @typedef {{ title: string, author?: string, genre?: string, why?: string }} BookItem */
/** @typedef {{ title: string, amount?: string, deadline?: string, note?: string }} MoneyItem */
/** @typedef {{ name: string, role: string, action: string, deadline?: string }} NetworkItem */
/** @typedef {{ title: string, phase?: string, deadline?: string, priority?: string, days?: number }} StepItem */
/** @typedef {{ name: string, period: string, focus: string }} PhaseItem */

export function parseHorizon(text, defaults) {
  const yearMatch = text.match(/(\d+)\s*(год|year|лет|года)/i)
  if (yearMatch) return { label: `${yearMatch[1]} ${Number(yearMatch[1]) === 1 ? 'год' : 'года'}`, days: Number(yearMatch[1]) * 365 }

  const monthMatch = text.match(/(\d+)\s*(мес|month)/i)
  if (monthMatch) return { label: `${monthMatch[1]} мес.`, days: Number(monthMatch[1]) * 30 }

  const weekMatch = text.match(/(\d+)\s*(нед|week)/i)
  if (weekMatch) return { label: `${weekMatch[1]} нед.`, days: Number(weekMatch[1]) * 7 }

  if (defaults?.days) return defaults
  return { label: '1 год', days: 365 }
}

export function hasExplicitHorizon(text) {
  return /(\d+)\s*(год|year|лет|года|мес|month|нед|week)/i.test(text)
}

function dl(from, days) {
  return format(addDays(from, days), 'yyyy-MM-dd')
}

function phaseEnd(from, totalDays, ratio) {
  return dl(from, Math.round(totalDays * ratio))
}

function extractVision(text) {
  const cleaned = text
    .replace(/^я\s+хочу\s+/i, '')
    .replace(/^мне\s+нужно\s+/i, '')
    .replace(/^хочу\s+/i, '')
    .trim()
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

function buildBusinessStrategy(text, horizon, today) {
  const { days, label } = horizon
  const vision = extractVision(text)

  return {
    type: 'strategic',
    vision,
    horizon: label,
    horizonDays: days,
    title: vision,
    summary: `Стратегический план на ${label}: от идеи до запуска. Не список задач — дорожная карта жизни.`,
    category: 'business',
    phases: [
      { name: 'Фундамент', period: `0–${Math.round(days * 0.25 / 30)} мес`, focus: 'Идея, исследование рынка, первые навыки' },
      { name: 'Создание', period: `${Math.round(days * 0.25 / 30)}–${Math.round(days * 0.5 / 30)} мес`, focus: 'MVP, первые клиенты, финансы' },
      { name: 'Рост', period: `${Math.round(days * 0.5 / 30)}–${Math.round(days * 0.85 / 30)} мес`, focus: 'Маркетинг, команда, стабильный доход' },
      { name: 'Запуск', period: `${Math.round(days * 0.85 / 30)}–${Math.round(days / 30)} мес`, focus: 'Официальное открытие, масштаб' },
    ],
    skills: [
      { title: 'Маркетинг и продажи', category: '📊 Управление', targetLevel: 4, deadline: phaseEnd(today, days, 0.4), note: 'Умение находить клиентов и закрывать сделки' },
      { title: 'Финансовая грамотность', category: '📊 Управление', targetLevel: 4, deadline: phaseEnd(today, days, 0.3), note: 'P&L, cash flow, unit-экономика' },
      { title: 'Переговоры', category: '🗣️ Коммуникация', targetLevel: 4, deadline: phaseEnd(today, days, 0.5), note: 'Партнёры, инвесторы, клиенты' },
      { title: 'Product / услуга', category: '💻 Технические', targetLevel: 3, deadline: phaseEnd(today, days, 0.35), note: 'Создание того, что продаёшь' },
      { title: 'Бизнес-право и налоги', category: '📊 Управление', targetLevel: 3, deadline: phaseEnd(today, days, 0.6), note: 'Регистрация, договоры, базовые обязательства' },
    ],
    books: [
      { title: 'The Lean Startup', author: 'Eric Ries', genre: '💼 Бизнес', why: 'Как проверять идеи без больших вложений' },
      { title: 'Zero to One', author: 'Peter Thiel', genre: '💼 Бизнес', why: 'Стратегическое мышление предпринимателя' },
      { title: 'The Mom Test', author: 'Rob Fitzpatrick', genre: '💼 Бизнес', why: 'Как разговаривать с клиентами и валидировать идею' },
      { title: 'Rework', author: 'Jason Fried', genre: '💼 Бизнес', why: 'Простой подход к бизнесу без лишнего' },
      { title: 'Думай медленно… решай быстро', author: 'Daniel Kahneman', genre: '🌱 Саморазвитие', why: 'Принятие решений под неопределённостью' },
    ],
    money: [
      { title: 'Подушка безопасности (3 мес расходов)', amount: '—', deadline: phaseEnd(today, days, 0.15), note: 'Перед рискованными шагами' },
      { title: 'Стартовый капитал на MVP', amount: '500–2000€', deadline: phaseEnd(today, days, 0.35), note: 'Минимум для первой версии' },
      { title: 'Первый доход от бизнеса', amount: '100€+', deadline: phaseEnd(today, days, 0.55), note: 'Подтверждение спроса' },
      { title: 'Выход на break-even', amount: '0€ убыток/мес', deadline: phaseEnd(today, days, 0.85), note: 'Бизнес сам себя кормит' },
      { title: 'Резерв на регистрацию и юр. расходы', amount: '300–800€', deadline: phaseEnd(today, days, 0.65), note: 'ИП / ООО / самозанятость' },
    ],
    network: [
      { name: 'Ментор-предприниматель', role: 'Наставник', action: 'Найти и договориться о 1 встрече в месяц', deadline: phaseEnd(today, days, 0.1) },
      { name: 'Сообщество / коворкинг', role: 'Среда', action: 'Вступить в 1 предпринимательское комьюнити', deadline: phaseEnd(today, days, 0.12) },
      { name: '10 интервью с клиентами', role: 'Валидация', action: 'Провести глубинные интервью до MVP', deadline: phaseEnd(today, days, 0.25) },
      { name: 'Бухгалтер / юрист', role: 'Эксперт', action: 'Консультация по форме бизнеса', deadline: phaseEnd(today, days, 0.55) },
      { name: '3 потенциальных партнёра', role: 'Партнёрство', action: 'Кофе-встречи, обсуждение синергии', deadline: phaseEnd(today, days, 0.4) },
    ],
    steps: [
      { title: 'Сформулировать проблему и решение в 1 предложении', phase: 'Фундамент', days: 7, priority: 'high' },
      { title: 'Исследовать 5 конкурентов и их цены', phase: 'Фундамент', days: 21, priority: 'high' },
      { title: 'Определить целевую аудиторию (1 персона)', phase: 'Фундамент', days: 30, priority: 'high' },
      { title: 'Провести 10 интервью с потенциальными клиентами', phase: 'Фундамент', days: 60, priority: 'high' },
      { title: 'Создать MVP / первую версию услуги', phase: 'Создание', days: Math.round(days * 0.35), priority: 'high' },
      { title: 'Получить первых 3 платящих клиентов', phase: 'Создание', days: Math.round(days * 0.45), priority: 'high' },
      { title: 'Настроить учёт доходов и расходов', phase: 'Создание', days: Math.round(days * 0.4), priority: 'mid' },
      { title: 'Запустить канал привлечения (соцсети / сарафан)', phase: 'Рост', days: Math.round(days * 0.55), priority: 'high' },
      { title: 'Зарегистрировать бизнес официально', phase: 'Рост', days: Math.round(days * 0.65), priority: 'high' },
      { title: 'Нанять первого помощника или фрилансера', phase: 'Рост', days: Math.round(days * 0.75), priority: 'mid' },
      { title: 'Достичь стабильного месячного дохода', phase: 'Запуск', days: Math.round(days * 0.85), priority: 'high' },
      { title: '🚀 Официальный запуск / открытие', phase: 'Запуск', days, priority: 'high' },
    ],
    habits: [
      { name: '📊 15 мин — финансы', icon: '💰' },
      { name: '🤝 1 контакт в день', icon: '🤝' },
    ],
    tips: [
      'Стратегия важнее скорости — не пропускай валидацию',
      'Деньги и навыки растут параллельно, не последовательно',
      'Каждый месяц — review: что работает, что нет',
    ],
  }
}

function buildGenericStrategy(text, horizon, today) {
  const { days, label } = horizon
  const vision = extractVision(text)

  return {
    type: 'strategic',
    vision,
    horizon: label,
    horizonDays: days,
    title: vision,
    summary: `Персональная стратегия на ${label}. AI разложил цель на навыки, ресурсы, связи и шаги.`,
    category: 'personal',
    phases: [
      { name: 'Старт', period: `0–${Math.round(days * 0.2 / 30)} мес`, focus: 'Ясность, ресурсы, первые шаги' },
      { name: 'Движение', period: `${Math.round(days * 0.2 / 30)}–${Math.round(days * 0.7 / 30)} мес`, focus: 'Системная работа каждую неделю' },
      { name: 'Результат', period: `${Math.round(days * 0.7 / 30)}–${Math.round(days / 30)} мес`, focus: 'Финишная прямая и закрепление' },
    ],
    skills: [
      { title: 'Самодисциплина и фокус', category: '🧠 Аналитика', targetLevel: 4, deadline: phaseEnd(today, days, 0.3) },
      { title: 'Планирование и приоритеты', category: '📊 Управление', targetLevel: 4, deadline: phaseEnd(today, days, 0.2) },
      { title: 'Навык, связанный с целью', category: '🌱 Саморазвитие', targetLevel: 3, deadline: phaseEnd(today, days, 0.5), note: `Для: ${vision}` },
    ],
    books: [
      { title: 'Atomic Habits', author: 'James Clear', genre: '🌱 Саморазвитие', why: 'Система маленьких шагов' },
      { title: 'Deep Work', author: 'Cal Newport', genre: '🌱 Саморазвитие', why: 'Фокус на главном' },
      { title: 'The 12 Week Year', author: 'Moran & Lennington', genre: '💼 Бизнес', why: 'Сжатые дедлайны и execution' },
    ],
    money: [
      { title: 'Бюджет на цель', amount: 'определи сам', deadline: phaseEnd(today, days, 0.1), note: 'Сколько нужно и откуда' },
      { title: 'Первые накопления / инвестиции', amount: '—', deadline: phaseEnd(today, days, 0.35) },
      { title: 'Кontrol point: финансы под контролем', amount: '—', deadline: phaseEnd(today, days, 0.7) },
    ],
    network: [
      { name: 'Человек, который уже достиг этого', role: 'Ментор', action: 'Попросить совет или созвон', deadline: phaseEnd(today, days, 0.15) },
      { name: 'Accountability partner', role: 'Поддержка', action: 'Еженедельный check-in', deadline: phaseEnd(today, days, 0.1) },
    ],
    steps: [
      { title: 'Записать цель максимально конкретно', phase: 'Старт', days: 3, priority: 'high' },
      { title: 'Разбить на 3 больших этапа', phase: 'Старт', days: 7, priority: 'high' },
      { title: 'Первый измеримый результат', phase: 'Старт', days: 30, priority: 'high' },
      { title: 'Еженедельный review прогресса', phase: 'Движение', days: Math.round(days * 0.5), priority: 'mid' },
      { title: 'Корректировка стратегии по итогам', phase: 'Движение', days: Math.round(days * 0.6), priority: 'mid' },
      { title: `🎯 Достижение: ${vision}`, phase: 'Результат', days, priority: 'high' },
    ],
    habits: [],
    tips: ['Стратегия без действий — мечта. Действия без стратегии — хаос.', 'Раз в месяц перечитывай этот план'],
  }
}

function buildPurchaseStrategy(text, horizon, today) {
  const vision = extractVision(text)
  const isCar = /машин|авто|barbus|brabus|mercedes|bmw|тесла|porsche|car|бентли|ламбор/i.test(text)
  const isLuxury = /brabus|barbus|porsche|ламбор|ferrari|бентли|rolls|maybach/i.test(text)
  const days = horizon.days
  const label = horizon.label
  const targetAmount = isLuxury ? '150000–300000€' : isCar ? '15000–50000€' : 'цель уточни'

  return {
    type: 'strategic',
    vision,
    horizon: label,
    horizonDays: days,
    title: vision,
    summary: `План накопления и покупки на ${label}. AI разложил каждую неделю: деньги → накопления → покупка.`,
    category: 'purchase',
    purchaseType: isCar ? 'car' : 'item',
    targetAmount,
    phases: [
      { name: 'Фундамент', period: `0–${Math.round(days * 0.2 / 30)} мес`, focus: 'Аудит финансов, цель, первые накопления' },
      { name: 'Накопление', period: `${Math.round(days * 0.2 / 30)}–${Math.round(days * 0.75 / 30)} мес`, focus: 'Системное откладывание каждую неделю' },
      { name: 'Подготовка', period: `${Math.round(days * 0.75 / 30)}–${Math.round(days * 0.95 / 30)} мес`, focus: 'Выбор, переговоры, проверка' },
      { name: 'Покупка', period: `финал`, focus: '🚗 Цель достигнута' },
    ],
    skills: [
      { title: 'Финансовая грамотность', category: '📊 Управление', targetLevel: 4, deadline: phaseEnd(today, days, 0.25), note: 'Бюджет, накопления, проценты' },
      { title: 'Переговоры', category: '🗣️ Коммуникация', targetLevel: 3, deadline: phaseEnd(today, days, 0.85), note: isCar ? 'Торг у дилера' : 'Лучшая цена' },
    ],
    books: [
      { title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki', genre: '💼 Бизнес', why: 'Мышление денег и накоплений' },
      { title: 'The Psychology of Money', author: 'Morgan Housel', genre: '💜 Психология', why: 'Дисциплина в долгой цели' },
      { title: 'I Will Teach You to Be Rich', author: 'Ramit Sethi', genre: '💼 Бизнес', why: 'Автоматизация финансов' },
    ],
    money: [
      { title: 'Аудит: сколько нужно на цель', amount: targetAmount, deadline: phaseEnd(today, days, 0.05), note: vision },
      { title: 'Подушка безопасности 3 мес', amount: '—', deadline: phaseEnd(today, days, 0.12) },
      { title: '25% суммы накоплено', amount: '25%', deadline: phaseEnd(today, days, 0.3) },
      { title: '50% суммы накоплено', amount: '50%', deadline: phaseEnd(today, days, 0.55) },
      { title: '75% — почти готова', amount: '75%', deadline: phaseEnd(today, days, 0.8) },
      { title: `🚗 ${vision}`, amount: '100%', deadline: phaseEnd(today, days, 0.98) },
    ],
    network: [
      { name: isCar ? 'Автосалон / дилер' : 'Продавец / эксперт', role: 'Покупка', action: 'Узнать цены, условия, trade-in', deadline: phaseEnd(today, days, 0.7) },
      { name: 'Финансовый советник или друг', role: 'Контроль', action: 'Проверить план накоплений', deadline: phaseEnd(today, days, 0.1) },
    ],
    habits: [
      { name: '💰 Трекинг расходов', icon: '💰' },
      { name: '🏦 Отложить % в понедельник', icon: '🏦' },
    ],
    tips: [
      'Откладывай в день зарплаты — автоматически',
      'Каждый месяц сверяй прогресс с milestone',
      isCar ? 'Не спеши — лучше подождать и купить без кредита' : 'Большая цель = маленькие шаги каждую неделю',
    ],
    steps: [],
  }
}

const STRATEGIC_TEMPLATES = [
  { match: /купить|куплю|buy|приобрест|машин|авто|barbus|brabus|mercedes|bmw|тесла|porsche|бентли|ламбор|ferrari|мото/i, build: buildPurchaseStrategy },
  { match: /бизнес|business|стартап|startup|открыть|компани|предприним/i, build: buildBusinessStrategy },
  { match: /экзамен|exam|сессия|уч[её]б/i, build: (text, h, today) => buildStudyStrategy(text, h, today) },
  { match: /квартир|дом|house|apartment|накоп/i, build: (text, h, today) => buildMoneyStrategy(text, h, today, 'Купить жильё') },
  { match: /1000|заработ|доход|€|eur/i, build: (text, h, today) => buildMoneyStrategy(text, h, today, 'Финансовая цель') },
]

function buildStudyStrategy(text, horizon, today) {
  const { days, label } = horizon
  const vision = extractVision(text)
  return {
    ...buildGenericStrategy(text, horizon, today),
    vision,
    title: vision,
    category: 'study',
    summary: `Стратегия подготовки на ${label}`,
    skills: [
      { title: 'Концентрация и запоминание', category: '🧠 Аналитика', targetLevel: 4, deadline: phaseEnd(today, days, 0.5) },
      { title: 'Тайм-менеджмент', category: '📊 Управление', targetLevel: 4, deadline: phaseEnd(today, days, 0.2) },
    ],
    books: [
      { title: 'Make It Stick', author: 'Brown, Roediger, McDaniel', genre: '🔬 Наука', why: 'Научные методы запоминания' },
      { title: 'A Mind for Numbers', author: 'Barbara Oakley', genre: '🌱 Саморазвитие', why: 'Как учиться эффективно' },
    ],
    steps: [
      { title: 'Составить список всех тем', phase: 'Старт', days: 2, priority: 'high' },
      { title: 'План по неделям до экзамена', phase: 'Старт', days: 5, priority: 'high' },
      { title: 'Первая контрольная / пробник', phase: 'Движение', days: Math.round(days * 0.5), priority: 'high' },
      { title: 'Финальное повторение', phase: 'Результат', days: Math.max(days - 3, 1), priority: 'high' },
    ],
    habits: [{ name: '📚 Учёба 45 мин', icon: '📚' }],
  }
}

function buildMoneyStrategy(text, horizon, today, defaultTitle) {
  const { days, label } = horizon
  const vision = extractVision(text)
  return {
    ...buildGenericStrategy(text, horizon, today),
    vision,
    title: vision || defaultTitle,
    category: 'money',
    summary: `Финансовая стратегия на ${label}`,
    money: [
      { title: 'Аудит: доходы, расходы, подписки', amount: '—', deadline: phaseEnd(today, days, 0.05) },
      { title: 'Автоматический % на накопления', amount: '10–20%', deadline: phaseEnd(today, days, 0.1) },
      { title: 'Первый milestone накоплений', amount: '25% цели', deadline: phaseEnd(today, days, 0.35) },
      { title: 'Основная сумма достигнута', amount: '100%', deadline: phaseEnd(today, days, 0.95) },
    ],
    habits: [{ name: '💰 Трекинг расходов', icon: '💰' }],
  }
}

export function generateStrategicPlan(prompt) {
  const trimmed = prompt.trim()
  if (!trimmed) return null

  const today = new Date()
  let template = null
  for (const tpl of STRATEGIC_TEMPLATES) {
    if (tpl.match.test(trimmed)) {
      template = tpl
      break
    }
  }

  const isPurchase = template?.build === buildPurchaseStrategy
  const defaultHorizon = isPurchase && !hasExplicitHorizon(trimmed)
    ? { label: '2 года', days: 730 }
    : null
  const horizon = parseHorizon(trimmed, defaultHorizon)

  let base
  if (template) base = template.build(trimmed, horizon, today)
  else base = buildGenericStrategy(trimmed, horizon, today)

  return expandPlanToTimeline(base, today)
}

export function stripPreviousStrategic(data) {
  const weekly = {}
  for (const [key, tasks] of Object.entries(data.weeklyTasks || {})) {
    const kept = tasks.filter(t => !t.strategic)
    if (kept.length) weekly[key] = kept
  }
  return {
    weeklyTasks: weekly,
    tasks: (data.tasks || []).filter(t => !t.strategic),
    dreams: (data.dreams || []).filter(d => !d.strategic),
    strategies: (data.strategies || []).filter(s => !s.applied),
  }
}

/** Backward-compatible wrapper */
export function generatePlan(prompt) {
  return generateStrategicPlan(prompt)
}

export function applyStrategicPlan(plan, data) {
  const today = new Date()
  const todayKey = format(today, 'yyyy-MM-dd')
  const ts = Date.now()

  const cleaned = stripPreviousStrategic(data)
  const scheduled = plan.scheduledTasks || []
  const { weeklyTasks: distributedWeekly, tasks: scheduledMainTasks } = distributeToCalendar(
    scheduled,
    cleaned.weeklyTasks || {},
  )

  const newTasks = [...cleaned.tasks, ...scheduledMainTasks]
  const newWeekly = distributedWeekly
  const newHabits = [...(data.habits || [])]
  const newDreams = [...cleaned.dreams]
  const newChallenges = [...(data.challenges || [])]
  const newSkills = [...(data.careerSkills || [])]
  const newBooks = [...(data.readingList || [])]
  const newContacts = [...(data.networkContacts || [])]
  const newStrategies = [...cleaned.strategies]
  const newMonthlyNotes = { ...(data.monthlyNotes || {}) }

  const dreamId = ts
  const dreamGoals = buildDreamGoalChain(plan, dreamId, ts)

  newDreams.push({
    id: dreamId,
    title: plan.vision,
    description: `${plan.summary} · ${plan.stats?.totalTasks || scheduled.length} задач на ${plan.stats?.totalMonths || '?'} мес.`,
    category: plan.category === 'business' ? '💼 Карьера' : plan.category === 'money' || plan.category === 'purchase' ? '💰 Финансы' : plan.category === 'study' ? '📚 Учёба' : '🌟 Другое',
    deadline: format(addDays(today, plan.horizonDays || 365), 'yyyy-MM-dd'),
    achieved: false,
    steps: [],
    goals: dreamGoals,
    createdAt: today.toISOString(),
    strategic: true,
  })

  ;(plan.months || []).forEach(month => {
    const milestone = month.tasks.find(t => t.type === 'milestone')
    if (milestone) {
      newMonthlyNotes[`${month.key}-01`] = `🎯 ${month.label}: ${milestone.title}`
    }
  })

  ;(plan.skills || []).forEach((s, i) => {
    if (!newSkills.some(x => x.name === s.title)) {
      newSkills.push({
        id: ts + i * 10,
        name: s.title,
        category: s.category || '📊 Управление',
        level: 1,
        target: s.targetLevel || 4,
        notes: s.note || `Стратегия: ${plan.vision}`,
        addedAt: today.toISOString(),
        deadline: s.deadline,
      })
    }
  })

  ;(plan.books || []).forEach((b, i) => {
    if (!newBooks.some(x => x.title === b.title)) {
      newBooks.push({
        id: ts + i * 20,
        title: b.title,
        author: b.author || '',
        genre: b.genre || '💼 Бизнес',
        status: 'wishlist',
        rating: 0,
        notes: b.why ? [{ text: b.why, date: today.toISOString() }] : [],
        createdAt: today.toISOString(),
        strategic: true,
      })
    }
  })

  ;(plan.network || []).forEach((n, i) => {
    newContacts.push({
      id: ts + i * 30,
      name: n.name,
      role: n.role,
      note: `${n.action}${n.deadline ? ` · до ${n.deadline}` : ''}`,
      addedAt: today.toISOString(),
      status: 'planned',
    })
  })

  ;(plan.habits || []).forEach((h, i) => {
    if (!newHabits.some(x => x.name === h.name)) {
      newHabits.push({
        id: ts + i * 400,
        name: h.name,
        icon: h.icon || '⭐',
        active: true,
        createdAt: today.toISOString(),
      })
      newChallenges.push({
        id: ts + i * 500,
        title: h.name,
        target: plan.horizonDays || 90,
        progress: 0,
        unit: 'days',
        startDate: todayKey,
        active: true,
      })
    }
  })

  newStrategies.push({
    id: ts,
    ...plan,
    dreamId,
    createdAt: today.toISOString(),
    applied: true,
  })

  return {
    tasks: newTasks,
    weeklyTasks: newWeekly,
    monthlyNotes: newMonthlyNotes,
    habits: newHabits,
    dreams: newDreams,
    challenges: newChallenges,
    careerSkills: newSkills,
    readingList: newBooks,
    networkContacts: newContacts,
    strategies: newStrategies,
    careerGoalTitle: plan.vision,
    careerGoalDeadline: format(addDays(today, plan.horizonDays || 365), 'yyyy-MM-dd'),
    aiPlans: [...(data.aiPlans || []), {
      id: ts,
      title: plan.vision,
      type: 'strategic',
      taskCount: plan.stats?.totalTasks,
      createdAt: today.toISOString(),
      tips: plan.tips,
    }],
  }
}

export function applyPlan(plan, data) {
  if (plan?.type === 'strategic') return applyStrategicPlan(plan, data)
  return applyLegacyPlan(plan, data)
}

function applyLegacyPlan(plan, data) {
  const today = new Date()
  const expanded = expandPlanToTimeline({
    ...plan,
    type: 'strategic',
    vision: plan.title,
    horizon: '1 год',
    horizonDays: 365,
    skills: [],
    books: [],
    money: [],
    network: [],
    phases: [],
    category: 'personal',
  }, today)
  return applyStrategicPlan(expanded, data)
}
