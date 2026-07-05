import { addDays, addMonths, format, startOfWeek } from 'date-fns'
import { ru } from 'date-fns/locale'

/** Развернуть базовую стратегию в полный календарь от А до Я */
export function expandPlanToTimeline(basePlan, startDate = new Date()) {
  const days = basePlan.horizonDays || 365
  const weeks = Math.ceil(days / 7)
  const months = Math.max(1, Math.ceil(days / 30))

  const expanders = {
    business: expandBusiness,
    study: expandStudy,
    money: expandMoney,
    purchase: expandPurchase,
    personal: expandPersonal,
  }

  const expand = expanders[basePlan.category] || expandPersonal
  const scheduledTasks = expand(basePlan, startDate, days, weeks, months)
  const monthBlocks = buildMonthBlocks(scheduledTasks, startDate, months)
  const phases = enrichPhases(basePlan.phases, scheduledTasks, weeks)

  return {
    ...basePlan,
    scheduledTasks,
    months: monthBlocks,
    phases,
    stats: {
      totalTasks: scheduledTasks.length,
      totalWeeks: weeks,
      totalMonths: months,
      milestoneCount: scheduledTasks.filter(t => t.type === 'milestone').length,
      reviewCount: scheduledTasks.filter(t => t.type === 'review').length,
    },
    steps: scheduledTasks.filter(t => t.type === 'task' || t.type === 'milestone'),
  }
}

function buildMonthBlocks(tasks, startDate, monthCount) {
  return Array.from({ length: monthCount }, (_, m) => {
    const monthStart = addMonths(startDate, m)
    const monthEnd = addMonths(startDate, m + 1)
    const monthTasks = tasks.filter(t => {
      const d = new Date(t.date + 'T12:00:00')
      return d >= monthStart && d < monthEnd
    })
    const key = format(monthStart, 'yyyy-MM')
    return {
      index: m + 1,
      key,
      label: format(monthStart, 'LLLL yyyy', { locale: ru }),
      theme: monthTasks.find(t => t.type === 'milestone')?.title?.replace(/^🎯\s*/, '') || `Месяц ${m + 1}`,
      tasks: monthTasks,
      taskCount: monthTasks.length,
    }
  })
}

function enrichPhases(phases, tasks, weeks) {
  if (!phases?.length) return phases
  return phases.map((ph, i) => {
    const ratio = (i + 1) / phases.length
    const weekEnd = Math.round(weeks * ratio)
    const weekStart = i === 0 ? 1 : Math.round(weeks * (i / phases.length)) + 1
    const phaseTasks = tasks.filter(t => t.week >= weekStart && t.week <= weekEnd)
    return { ...ph, weekStart, weekEnd, taskCount: phaseTasks.length }
  })
}

function pushTask(list, { title, date, type = 'task', priority = 'mid', phase, week, month, pillar, note }) {
  list.push({ title, date, type, priority, phase, week, month, pillar, note })
}

function spreadWeek(list, weekStart, weekNum, phase, tasks, pillar = 'steps') {
  tasks.forEach((t, i) => {
    const dayOffset = [0, 2, 4, 6][i % 4]
    pushTask(list, {
      title: t.title,
      date: format(addDays(weekStart, dayOffset), 'yyyy-MM-dd'),
      priority: t.priority || 'mid',
      phase,
      week: weekNum,
      pillar,
      note: t.note,
      type: t.type || 'task',
    })
  })
}

// ─── BUSINESS: полная дорожная карта ───────────────────────────────────────

const BUSINESS_W1_4 = [
  [{ title: 'Записать идею бизнеса в 1 предложении' }, { title: 'Определить проблему, которую решаешь' }, { title: 'Написать «зачем мне это» — 10 причин' }],
  [{ title: 'Составить список из 10 ниш / идей' }, { title: 'Выбрать топ-3 для исследования' }, { title: 'Погуглить спрос по каждой нише' }],
  [{ title: 'Изучить 5 конкурентов: цены, аудитория' }, { title: 'Записать их сильные и слабые стороны' }, { title: 'Найти пробел на рынке' }],
  [{ title: 'Создать портрет идеального клиента' }, { title: 'Написать 5 болей клиента' }, { title: 'Сформулировать уникальное предложение (UVP)' }],
]

const BUSINESS_W5_8 = [
  [{ title: 'Составить список из 20 потенциальных клиентов' }, { title: 'Подготовить 5 вопросов для интервью' }, { title: 'Интервью #1 с потенциальным клиентом', priority: 'high' }],
  [{ title: 'Интервью #2 и #3 — записать инсайты' }, { title: 'Обновить UVP по результатам' }, { title: 'Проверить готовность платить' }],
  [{ title: 'Интервью #4 и #5' }, { title: 'Интервью #6 и #7' }, { title: 'Сводка: что клиенты реально хотят' }],
  [{ title: 'Интервью #8, #9, #10 — финал валидации' }, { title: 'Решение: идём дальше или pivot?' }, { title: 'Зафиксировать validated problem', priority: 'high' }],
]

function expandBusiness(plan, start, days, weeks, months) {
  const tasks = []
  const phaseLen = weeks / 4

  for (let w = 0; w < weeks; w++) {
    const weekNum = w + 1
    const weekStart = addDays(startOfWeek(addDays(start, w * 7), { weekStartsOn: 1 }), 0)
    const ratio = w / weeks

    let phase = 'Фундамент'
    if (ratio >= 0.25 && ratio < 0.5) phase = 'Создание'
    else if (ratio >= 0.5 && ratio < 0.85) phase = 'Рост'
    else if (ratio >= 0.85) phase = 'Запуск'

    if (w < 4) {
      spreadWeek(tasks, weekStart, weekNum, phase, BUSINESS_W1_4[w])
    } else if (w < 8) {
      spreadWeek(tasks, weekStart, weekNum, phase, BUSINESS_W5_8[w - 4])
    } else if (w < Math.round(phaseLen)) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Нед ${weekNum}: Проработать бизнес-модель (Canvas)` },
        { title: 'Посчитать unit-экономику на бумаге' },
        { title: 'Определить каналы привлечения клиентов' },
      ])
    } else if (w < phaseLen * 2) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Нед ${weekNum}: Работа над MVP / первой версией` },
        { title: 'Сделать минимум 1 deliverable для клиента' },
        { title: 'Попросить feedback у 2 человек' },
      ])
    } else if (w < phaseLen * 2.5) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Нед ${weekNum}: Поиск первых клиентов` },
        { title: 'Отправить 5 персональных предложений' },
        { title: 'Follow-up с теми, кто не ответил' },
      ])
    } else if (w < phaseLen * 3) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Нед ${weekNum}: Настройка маркетинга` },
        { title: '1 пост / контент для привлечения' },
        { title: 'Проанализировать что сработало' },
      ])
    } else if (w < phaseLen * 3.4) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Нед ${weekNum}: Финансы и учёт` },
        { title: 'Записать все доходы и расходы' },
        { title: 'Отложить % на развитие' },
      ])
    } else if (w < weeks - 4) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Нед ${weekNum}: Масштабирование процессов` },
        { title: 'Автоматизировать 1 рутинную задачу' },
        { title: 'Делегировать или нанять помощь' },
      ])
    } else {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Нед ${weekNum}: Финальная подготовка к запуску` },
        { title: 'Чеклист: всё готово к открытию?' },
        w === weeks - 1
          ? { title: '🚀 ЗАПУСК БИЗНЕСА — финальная точка', priority: 'high', type: 'milestone' }
          : { title: 'Проверить все системы' },
      ])
    }

    pushTask(tasks, {
      title: `📊 Еженедельный review — неделя ${weekNum}`,
      date: format(addDays(weekStart, 6), 'yyyy-MM-dd'),
      type: 'review',
      priority: 'mid',
      phase,
      week: weekNum,
    })
  }

  addMonthlyBlocks(tasks, start, months, plan, 'business')
  addSkillSchedule(tasks, start, plan.skills, weeks)
  addBookSchedule(tasks, start, plan.books, weeks)
  addNetworkSchedule(tasks, start, plan.network, months)
  addMoneySchedule(tasks, start, plan.money, months)

  return tasks.sort((a, b) => a.date.localeCompare(b.date))
}

function expandStudy(plan, start, days, weeks, months) {
  const tasks = []
  const topicsPerWeek = 2

  for (let w = 0; w < weeks; w++) {
    const weekNum = w + 1
    const weekStart = addDays(startOfWeek(addDays(start, w * 7), { weekStartsOn: 1 }), 0)
    const phase = w < weeks * 0.2 ? 'Старт' : w < weeks * 0.85 ? 'Подготовка' : 'Финиш'

    if (w === 0) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: 'Составить полный список тем / билетов' },
        { title: 'Оценить сильные и слабые темы' },
        { title: 'Создать календарь подготовки до экзамена' },
      ])
    } else if (w === weeks - 1) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: 'Финальное повторение всех тем' },
        { title: 'Лёгкий день — только слабые места' },
        { title: '🎓 ЭКЗАМЕН — финальная точка', priority: 'high', type: 'milestone' },
      ])
    } else {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Тема ${w * topicsPerWeek - 1}: изучить + конспект` },
        { title: `Тема ${w * topicsPerWeek}: практика / задачи` },
        { title: 'Мини-тест или самопроверка' },
      ])
    }

    pushTask(tasks, {
      title: `📊 Review недели ${weekNum} — что выучила?`,
      date: format(addDays(weekStart, 6), 'yyyy-MM-dd'),
      type: 'review',
      week: weekNum,
      phase,
    })
  }

  addMonthlyBlocks(tasks, start, months, plan, 'study')
  addBookSchedule(tasks, start, plan.books, weeks)
  return tasks.sort((a, b) => a.date.localeCompare(b.date))
}

function expandMoney(plan, start, days, weeks, months) {
  const tasks = []
  const pctSteps = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1.0]
  const finalIcon = plan.category === 'purchase' || plan.purchaseType === 'car' ? '🚗' : '🏠'

  for (let w = 0; w < weeks; w++) {
    const weekNum = w + 1
    const weekStart = addDays(startOfWeek(addDays(start, w * 7), { weekStartsOn: 1 }), 0)
    const progress = Math.round((w / weeks) * 100)

    spreadWeek(tasks, weekStart, weekNum, 'Накопление', [
      { title: `Записать расходы за неделю ${weekNum}` },
      { title: `Перевести на накопления (нед ${weekNum})`, priority: 'high' },
      { title: progress >= 95 ? `${finalIcon} ЦЕЛЬ ДОСТИГНУТА — финальная точка` : `Прогресс: ~${progress}% к цели`, type: progress >= 95 ? 'milestone' : 'task' },
    ])

    pushTask(tasks, {
      title: `💰 Финансовый review — неделя ${weekNum}`,
      date: format(addDays(weekStart, 6), 'yyyy-MM-dd'),
      type: 'review',
      week: weekNum,
    })
  }

  pctSteps.forEach((pct, i) => {
    if (i >= months) return
    const d = addMonths(start, i)
    pushTask(tasks, {
      title: `🎯 Milestone: ${Math.round(pct * 100)}% финансовой цели`,
      date: format(d, 'yyyy-MM-dd'),
      type: 'milestone',
      priority: 'high',
      month: i + 1,
    })
  })

  addMonthlyBlocks(tasks, start, months, plan, 'money')
  return tasks.sort((a, b) => a.date.localeCompare(b.date))
}

function expandPurchase(plan, start, days, weeks, months) {
  const tasks = []
  const isCar = plan.purchaseType === 'car'
  const vision = plan.vision || plan.title

  for (let w = 0; w < weeks; w++) {
    const weekNum = w + 1
    const weekStart = addDays(startOfWeek(addDays(start, w * 7), { weekStartsOn: 1 }), 0)
    const ratio = w / weeks
    const progress = Math.round(ratio * 100)
    const phase = ratio < 0.2 ? 'Фундамент' : ratio < 0.75 ? 'Накопление' : ratio < 0.95 ? 'Подготовка' : 'Покупка'

    if (w === 0) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Уточнить цель: ${vision}`, priority: 'high' },
        { title: `Посчитать сумму: ${plan.targetAmount || 'сколько нужно'}`, priority: 'high' },
        { title: 'Аудит доходов и расходов за месяц', priority: 'high' },
        { title: isCar ? 'Изучить модели и цены (Brabus / аналоги)' : 'Сравнить варианты и цены' },
      ])
    } else if (w === 1) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: 'Настроить автоперевод на накопления', priority: 'high' },
        { title: 'Отменить лишние подписки и траты' },
        { title: isCar ? 'Составить shortlist из 3 моделей' : 'Выбрать 3 варианта покупки' },
      ])
    } else if (ratio >= 0.7 && ratio < 0.75) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: isCar ? 'Съездить на test drive / посмотреть авто' : 'Осмотреть товар лично', priority: 'high' },
        { title: 'Сравнить предложения дилеров / продавцов' },
        { title: 'Проверить историю / состояние / документы' },
      ])
    } else if (ratio >= 0.9 && ratio < 0.95) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: 'Финальные переговоры о цене', priority: 'high' },
        { title: 'Подготовить оплату и страховку' },
        { title: isCar ? 'Проверить авто у механика' : 'Последняя проверка перед покупкой' },
      ])
    } else if (w === weeks - 1) {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `🚗 ПОКУПКА: ${vision}`, priority: 'high', type: 'milestone' },
        { title: 'Оформить документы и страховку' },
        { title: 'Отметить milestone — цель достигнута! 🎉', type: 'milestone' },
      ])
    } else {
      spreadWeek(tasks, weekStart, weekNum, phase, [
        { title: `Перевести на накопления (нед ${weekNum})`, priority: 'high' },
        { title: `Трекинг расходов — неделя ${weekNum}` },
        { title: progress >= 75 ? `Прогресс ~${progress}% — почти готово` : `Прогресс ~${progress}% к цели` },
      ])
    }

    pushTask(tasks, {
      title: `💰 Финансовый review — неделя ${weekNum}`,
      date: format(addDays(weekStart, 6), 'yyyy-MM-dd'),
      type: 'review',
      week: weekNum,
      phase,
      pillar: 'money',
    })
  }

  const pctSteps = [0.25, 0.5, 0.75, 1.0]
  pctSteps.forEach((pct, i) => {
    if (i >= months) return
    const d = addMonths(start, Math.round((i + 1) * (months / pctSteps.length)) - 1)
    pushTask(tasks, {
      title: `🎯 ${Math.round(pct * 100)}% накоплено — ${vision}`,
      date: format(d, 'yyyy-MM-dd'),
      type: 'milestone',
      priority: 'high',
      month: i + 1,
      pillar: 'money',
    })
  })

  addMonthlyBlocks(tasks, start, months, plan, 'money')
  addSkillSchedule(tasks, start, plan.skills, weeks)
  addBookSchedule(tasks, start, plan.books, weeks)
  addNetworkSchedule(tasks, start, plan.network, months)
  return tasks.sort((a, b) => a.date.localeCompare(b.date))
}

function expandPersonal(plan, start, days, weeks, months) {
  const tasks = []

  for (let w = 0; w < weeks; w++) {
    const weekNum = w + 1
    const weekStart = addDays(startOfWeek(addDays(start, w * 7), { weekStartsOn: 1 }), 0)
    const ratio = w / weeks
    const phase = ratio < 0.2 ? 'Старт' : ratio < 0.85 ? 'Движение' : 'Результат'

    spreadWeek(tasks, weekStart, weekNum, phase, [
      { title: `Главная задача недели ${weekNum} к цели` },
      { title: '1 конкретный шаг вперёд' },
      { title: ratio >= 0.95 ? `🎯 ДОСТИЖЕНО: ${plan.vision}` : 'Проверить прогресс' },
    ])

    pushTask(tasks, {
      title: `📊 Review недели ${weekNum}`,
      date: format(addDays(weekStart, 6), 'yyyy-MM-dd'),
      type: 'review',
      week: weekNum,
      phase,
    })
  }

  addMonthlyBlocks(tasks, start, months, plan, 'personal')
  addSkillSchedule(tasks, start, plan.skills, weeks)
  addBookSchedule(tasks, start, plan.books, weeks)
  addNetworkSchedule(tasks, start, plan.network, months)
  return tasks.sort((a, b) => a.date.localeCompare(b.date))
}

function addMonthlyBlocks(tasks, start, months, plan, category) {
  const themes = {
    business: ['Идея и валидация', 'Исследование рынка', 'Бизнес-модель', 'MVP', 'Первые клиенты', 'Маркетинг', 'Финансы', 'Команда', 'Масштаб', 'Оптимизация', 'Подготовка', 'Запуск'],
    study: ['Диагностика', 'База', 'Углубление', 'Практика', 'Пробники', 'Финиш'],
    money: ['Аудит', 'Бюджет', 'Накопления', 'Контроль', 'Ускорение', 'Финиш'],
    personal: ['Старт', 'Привычка', 'Прогресс', 'Review', 'Ускорение', 'Финиш'],
  }
  const list = themes[category] || themes.personal

  for (let m = 0; m < months; m++) {
    const d = addMonths(start, m)
    const theme = list[m % list.length]
    pushTask(tasks, {
      title: `🎯 Месяц ${m + 1}: ${theme}`,
      date: format(d, 'yyyy-MM-dd'),
      type: 'milestone',
      priority: 'high',
      month: m + 1,
      note: plan.vision,
    })
    pushTask(tasks, {
      title: `📋 Планирование месяца ${m + 1} — расставить приоритеты`,
      date: format(addDays(d, 2), 'yyyy-MM-dd'),
      type: 'task',
      month: m + 1,
    })
  }
}

function addSkillSchedule(tasks, start, skills, weeks) {
  if (!skills?.length) return
  const interval = Math.max(1, Math.floor(weeks / skills.length))

  skills.forEach((skill, si) => {
    for (let level = 1; level <= (skill.targetLevel || 4); level++) {
      const w = si * interval + (level - 1) * Math.max(1, Math.floor(interval / 2))
      if (w >= weeks) break
      const weekStart = addDays(startOfWeek(addDays(start, w * 7), { weekStartsOn: 1 }), 1)
      pushTask(tasks, {
        title: `🧠 Навык «${skill.title}» — практика (уровень ${level})`,
        date: format(weekStart, 'yyyy-MM-dd'),
        type: 'skill',
        pillar: 'skills',
        priority: 'mid',
        week: w + 1,
        note: skill.note,
      })
    }
  })
}

function addBookSchedule(tasks, start, books, weeks) {
  if (!books?.length) return
  const interval = Math.max(2, Math.floor(weeks / books.length))

  books.forEach((book, i) => {
    const w = i * interval
    if (w >= weeks) return
    const weekStart = addDays(startOfWeek(addDays(start, w * 7), { weekStartsOn: 1 }), 2)
    pushTask(tasks, {
      title: `📖 Начать: «${book.title}»${book.author ? ` — ${book.author}` : ''}`,
      date: format(weekStart, 'yyyy-MM-dd'),
      type: 'book',
      pillar: 'books',
      priority: 'mid',
      week: w + 1,
      note: book.why,
    })
    pushTask(tasks, {
      title: `📖 Дочитать: «${book.title}»`,
      date: format(addDays(weekStart, interval * 7 - 3), 'yyyy-MM-dd'),
      type: 'book',
      pillar: 'books',
      priority: 'low',
      week: w + interval,
    })
  })
}

function addNetworkSchedule(tasks, start, network, months) {
  if (!network?.length) return
  const interval = Math.max(1, Math.floor(months / network.length))

  network.forEach((n, i) => {
    const m = i * interval
    if (m >= months) return
    const d = addMonths(start, m)
    pushTask(tasks, {
      title: `🤝 ${n.name}: ${n.action}`,
      date: format(addDays(d, 7), 'yyyy-MM-dd'),
      type: 'network',
      pillar: 'network',
      priority: 'high',
      month: m + 1,
    })
  })
}

function addMoneySchedule(tasks, start, money, months) {
  if (!money?.length) return
  money.forEach((m, i) => {
    const monthIdx = Math.round((i / money.length) * (months - 1))
    const d = addMonths(start, monthIdx)
    pushTask(tasks, {
      title: `💰 ${m.title}${m.amount && m.amount !== '—' ? ` (${m.amount})` : ''}`,
      date: format(addDays(d, 10), 'yyyy-MM-dd'),
      type: 'money',
      pillar: 'money',
      priority: 'high',
      month: monthIdx + 1,
      note: m.note,
    })
  })
}

export function distributeToCalendar(scheduledTasks, existingWeekly = {}) {
  const weekly = { ...existingWeekly }
  const mainTasks = []

  scheduledTasks.forEach((st, i) => {
    const id = Date.now() + i
    const entry = {
      id,
      text: st.title,
      done: false,
      priority: st.priority || 'mid',
      strategic: true,
      type: st.type,
      pillar: st.pillar,
      phase: st.phase,
      week: st.week,
    }

    weekly[st.date] = [...(weekly[st.date] || []), entry]

    mainTasks.push({
      id: id + 100000,
      text: st.title,
      category: st.pillar === 'skills' ? 'work' : 'personal',
      priority: st.priority || 'mid',
      deadline: st.date,
      note: [st.phase, st.note].filter(Boolean).join(' · '),
      done: false,
      createdAt: new Date().toISOString(),
      strategic: true,
      scheduledDate: st.date,
    })
  })

  return { weeklyTasks: weekly, tasks: mainTasks }
}

export function buildDreamGoalChain(plan, dreamId, ts) {
  return (plan.months || []).map((month, i) => ({
    id: ts + i + 1,
    title: month.label,
    done: false,
    tasks: month.tasks.slice(0, 8).map((t, j) => ({
      id: ts + i * 100 + j,
      text: t.title,
      done: false,
      date: t.date,
    })),
  }))
}
