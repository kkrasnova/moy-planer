import { format, addDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import { getTodayMoodPlan } from './moodRecommendations'
import { checkTodayEnough } from './todayEnough'

export function buildContext(data, dateKey = format(new Date(), 'yyyy-MM-dd')) {
  const weekly = (data.weeklyTasks || {})[dateKey] || []
  const dueToday = (data.tasks || []).filter(t => !t.done && t.deadline === dateKey)
  const todayTasks = [...weekly, ...dueToday.map(t => ({ ...t, text: t.text, done: t.done, priority: t.priority, id: t.id }))]
  const pending = todayTasks.filter(t => !t.done)
  const done = todayTasks.filter(t => t.done)
  const strategy = (data.strategies || []).filter(s => s.applied).slice(-1)[0] || null
  const mood = (data.moods || []).find(m => m.date === dateKey)
  const dailyPlan = getTodayMoodPlan(data, dateKey)
  const enough = checkTodayEnough(data)
  const hour = new Date().getHours()
  const name = data.profile?.name?.split(' ')[0] || 'друг'

  const strategicPending = pending.filter(t => t.strategic || t.type)
  const nextTask = pending.sort((a, b) => {
    const pri = { high: 0, mid: 1, low: 2 }
    return (pri[a.priority] || 1) - (pri[b.priority] || 1)
  })[0]

  return {
    dateKey,
    name,
    hour,
    todayTasks,
    pending,
    done,
    nextTask,
    strategicPending,
    strategy,
    mood,
    dailyPlan,
    enough,
    vision: strategy?.vision || data.careerGoalTitle || null,
    phase: nextTask?.phase || null,
    level: data.level || 1,
    habitsTotal: (data.habits || []).filter(h => h.active !== false).length,
    habitsDone: ((data.habitLogs || {})[dateKey] || []).length,
  }
}

const TASK_GUIDES = [
  { match: /интервью|клиент/i, guide: 'Подготовь 5 вопросов заранее. Слушай 80% времени. Не продавай — узнай боль. Запиши 3 инсайта после разговора.' },
  { match: /конкурент/i, guide: 'Открой их сайт, соцсети, отзывы. Запиши: цена, аудитория, сильные стороны, слабые. Найди 1 пробел, который ты можешь закрыть.' },
  { match: /MVP|верси/i, guide: 'Сделай минимум за 1 день. Одна функция, один клиент, один результат. Совершенство — враг запуска.' },
  { match: /mvp/i, guide: 'Сделай минимум за 1 день. Одна функция, один клиент, один результат.' },
  { match: /финанс|расход|доход|бюджет/i, guide: 'Открой таб «Финансы». Запиши каждый расход сегодня. Посмотри: что можно убрать? Отложи 10% сразу.' },
  { match: /книг|читать|прочит/i, guide: '20 страниц или 25 минут — таймер. Запиши 1 идею, которую применишь завтра.' },
  { match: /навык|практик/i, guide: '25 минут фокуса на одном навыке. Одно упражнение. Результат — в заметку.' },
  { match: /review|обзор/i, guide: '3 вопроса: Что сделала? Что не получилось? Что завтра — одно главное?' },
  { match: /ментор|знаком|контакт|нетворк/i, guide: 'Напиши короткое сообщение: кто ты, зачем пишешь, конкретная просьба. Без «можно вопрос?» — сразу суть.' },
  { match: /запуск|launch/i, guide: 'Чеклист: продукт готов? 3 клиента есть? Оплата работает? Пост/анонс написан? Жми.' },
  { match: /идея|ниш/i, guide: 'Запиши 10 идей за 10 минут без фильтра. Выбери 1. Проверь: есть ли люди с этой проблемой?' },
  { match: /экзамен|тема|уч[её]б/i, guide: '25 мин Pomodoro на одну тему. После — 5 вопросов себе без подсказок. Ошибки — в конспект.' },
]

export function getTaskGuide(task) {
  if (!task?.text) return 'Разбей на 3 микро-шага. Первый — на 5 минут. Начни с него прямо сейчас.'
  for (const g of TASK_GUIDES) {
    if (g.match.test(task.text)) return g.guide
  }
  return `«${task.text}» — сделай первый шаг за 5 минут. Не планируй дальше, пока не начнёшь. Потом напиши мне — разберём следующий шаг.`
}

export function generateDailyBriefing(data) {
  const ctx = buildContext(data)
  const lines = []

  if (ctx.hour < 12) lines.push(`Доброе утро, ${ctx.name}! 🌸`)
  else if (ctx.hour < 17) lines.push(`Привет, ${ctx.name}!`)
  else lines.push(`Добрый вечер, ${ctx.name}.`)

  if (ctx.vision) {
    lines.push(`Твоя большая цель: **${ctx.vision}**.`)
    if (ctx.phase) lines.push(`Сейчас фаза: ${ctx.phase}.`)
  }

  if (ctx.dailyPlan?.message) {
    lines.push(ctx.dailyPlan.message)
  }

  if (ctx.pending.length === 0) {
    lines.push('На сегодня задач нет. Хочешь — добавим из стратегии или отдыхаем.')
  } else {
    lines.push(`Сегодня ${ctx.pending.length} задач (${ctx.done.length} уже готово).`)
    if (ctx.nextTask) {
      lines.push(`\n🎯 **Сейчас главное:** ${ctx.nextTask.text}`)
      lines.push(getTaskGuide(ctx.nextTask))
    }
  }

  if (ctx.habitsTotal > 0) {
    lines.push(`\nПривычки: ${ctx.habitsDone}/${ctx.habitsTotal}.`)
  }

  if (ctx.enough.enough) {
    lines.push('\n✨ По плану «сегодня достаточно» — ты молодец. Можно отдыхать.')
  }

  return lines.join('\n')
}

export function getQuickPrompts(ctx) {
  const prompts = ['Что делать сейчас?', 'Как выполнить задачу?', 'Я устала', 'Что дальше?']
  if (ctx.nextTask) prompts.unshift(`Как: ${ctx.nextTask.text.slice(0, 30)}…`)
  if (ctx.vision) prompts.push('Напомни мою цель')
  if (ctx.pending.length > 1) prompts.push('На что сфокусироваться?')
  return prompts.slice(0, 6)
}

export function answerQuestion(question, data) {
  const ctx = buildContext(data)
  const q = question.trim().toLowerCase()
  const task = ctx.nextTask

  if (/что (делать|сейчас|перв|дальше)|с чего нач|помог/i.test(q)) {
    if (!task) return `На сегодня всё закрыто, ${ctx.name}! 🎉 ${ctx.vision ? `Большая цель «${ctx.vision}» движется. Завтра продолжим — или отдыхай.` : 'Отдохни или добавь задачу.'}`
    return `🎯 **Сейчас:** ${task.text}\n\n${getTaskGuide(task)}\n\n${ctx.pending.length > 1 ? `После этого — «${ctx.pending[1]?.text}».` : ''}`
  }

  if (/как/.test(q) && task) {
    const specific = ctx.pending.find(t => q.includes(t.text.toLowerCase().slice(0, 15)))
    const target = specific || task
    return `**${target.text}**\n\n${getTaskGuide(target)}\n\n💡 Если застряла — разбей на 3 шага по 5 минут.`
  }

  if (/устал|нет сил|не могу|тяжело|выгор|плохо/i.test(q)) {
    const limit = ctx.dailyPlan?.taskLimit || 2
    return `${ctx.name}, это нормально. 💜\n\nСегодня максимум **${limit}** задач. ${task ? `Оставь только: «${task.text}». Остальное — завтра.` : 'Отдых — тоже прогресс.'}\n\nВода, прогулка 10 мин, или просто ляг. Ты не робот.`
  }

  if (/цель|зачем|куда|мечт|стратег/i.test(q)) {
    if (!ctx.vision) return 'Большая цель пока не задана. Открой AI Life OS и построй стратегию — я буду вести каждый день.'
    const s = ctx.strategy
    return `🧭 **Твоя цель:** ${ctx.vision}\n${s?.horizon ? `Горизонт: ${s.horizon}.` : ''}\n${s?.summary || ''}\n\nКаждая задача сегодня — кусочек этого пути. ${task ? `Сейчас: «${task.text}».` : ''}`
  }

  if (/дальше|следующ|потом|next/i.test(q)) {
    if (ctx.pending.length < 2) return task ? `После «${task.text}» — на сегодня всё. Отметь выполненным и отдыхай.` : 'Следующий шаг — завтра утром. Я напомню.'
    return `1️⃣ ${ctx.pending[0].text}\n2️⃣ ${ctx.pending[1].text}\n${ctx.pending[2] ? `3️⃣ ${ctx.pending[2].text}` : ''}\n\nИди по порядку. Одна задача — один фокус.`
  }

  if (/фокус|концентр|отвлек/i.test(q)) {
    return '⚡ Открой **Фокус** — 25 мин без телефона. Одна задача на экран. Или **ADHD Mode** — там ещё проще. ' + (task ? `Задача: «${task.text}».` : '')
  }

  if (/сколько|остал|прогресс/i.test(q)) {
    return `📊 Сегодня: ${ctx.done.length}/${ctx.todayTasks.length} задач. ${ctx.vision ? `Цель: ${ctx.vision}.` : ''} Уровень ${ctx.level}. ${ctx.enough.enough ? 'День можно закрывать!' : `Ещё ~${ctx.pending.length} задач.`}`
  }

  if (/мотива|лен|прокраст/i.test(q)) {
    return `5 минут — только начать. Не «сделать всё», а **открыть документ / написать 1 строку**. ${task ? `Задача: «${task.text}».` : ''}\n\nТело движется — мозг догонит.`
  }

  if (/привыч/i.test(q)) {
    return ctx.habitsTotal
      ? `Привычки сегодня: ${ctx.habitsDone}/${ctx.habitsTotal}. Открой раздел **Привычки** и отметь. Маленькие ежедневные действия = большая цель.`
      : 'Привычек пока нет. AI Coach добавит их при запуске стратегии.'
  }

  if (/когда|дедлайн|успе/i.test(q)) {
    if (task?.deadline || task?.date) return `Ближайшее: «${task.text}» — ${task.deadline || task.date}. Не откладывай, начни сегодня хотя бы 15 мин.`
    return ctx.vision ? `Вся стратегия «${ctx.vision}» расписана по дням. Смотри **Неделя** и **Месяц**.` : 'Задачи с дедлайнами — в разделе Задачи.'
  }

  // Default contextual
  if (task) {
    return `Поняла тебя. ${ctx.vision ? `Мы идём к: «${ctx.vision}».` : ''}\n\nСейчас в фокусе: **${task.text}**\n${getTaskGuide(task)}\n\nСпроси «что дальше?» или «я устала» — подстроюсь.`
  }

  return `Я рядом, ${ctx.name}. ${ctx.vision ? `Цель: ${ctx.vision}.` : 'Построй стратегию в AI Life OS — буду вести каждый день.'}\n\nСпроси: «что делать сейчас?», «как выполнить задачу?», «я устала».`
}

export function getProactiveNudge(data) {
  const ctx = buildContext(data)
  const { hour, nextTask, pending, done, enough } = ctx

  if (hour >= 7 && hour < 10 && pending.length > 0) {
    return { text: `☀️ Доброе утро! Первая задача: «${nextTask?.text}». С чего начнём?`, prompts: ['Что делать сейчас?', 'Как выполнить?'] }
  }
  if (hour >= 12 && hour < 14 && done.length === 0 && pending.length > 0) {
    return { text: 'Полдень — самое время для первого шага. Даже 5 минут считаются.', prompts: ['Что делать сейчас?', 'Я устала'] }
  }
  if (hour >= 17 && hour < 20) {
    if (enough.enough) return { text: '✨ На сегодня достаточно. Ты молодец. Отдыхай.', prompts: ['Напомни мою цель'] }
    return { text: `Вечер: осталось ${pending.length} задач. ${nextTask ? `Главная: «${nextTask.text}».` : ''}`, prompts: ['Что дальше?', 'Я устала'] }
  }
  if (hour >= 21) {
    return { text: 'Поздно — береги себя. Завтра продолжим. Хорошего вечера 💜', prompts: ['Что на завтра?'] }
  }
  return null
}

export function getTomorrowPreview(data) {
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd')
  const tasks = (data.weeklyTasks || {})[tomorrow] || []
  if (!tasks.length) return 'Завтра пока пусто. После стратегии AI заполнит календарь.'
  const list = tasks.filter(t => !t.done).slice(0, 4).map((t, i) => `${i + 1}. ${t.text}`).join('\n')
  return `📅 **Завтра:**\n${list}${tasks.length > 4 ? `\n…и ещё ${tasks.length - 4}` : ''}`
}

export function formatBriefForChat(text) {
  return text.replace(/\*\*(.*?)\*\*/g, '$1')
}
