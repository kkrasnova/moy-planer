import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'
import { ru } from 'date-fns/locale'
import { getDaySnapshot } from './dayStats'

export function generateWeeklyReport(data, refDate = new Date()) {
  const weekStart = startOfWeek(refDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(refDate, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd })
  const weekKey = format(weekStart, 'yyyy-MM-dd')

  let tasksDone = 0
  let tasksTotal = 0
  let focusMinutes = 0
  let habitsDone = 0
  let waterDays = 0
  const moodScores = []
  const sleepHours = []
  const dayScores = []

  const categoryTime = { work: 0, personal: 0, health: 0, other: 0 }

  days.forEach(day => {
    const key = format(day, 'yyyy-MM-dd')
    const snap = getDaySnapshot(data, key)
    tasksDone += snap.tasksDone
    tasksTotal += snap.tasksTotal
    focusMinutes += snap.focusMinutes
    habitsDone += snap.habitsDone
    if (snap.water >= snap.waterGoal) waterDays++
    if (snap.mood) moodScores.push(snap.mood.score ?? snap.mood.mood ?? 3)
    if (snap.sleep?.hours) sleepHours.push(Number(snap.sleep.hours))

    const score = snap.tasksDone * 2 + snap.habitsDone + (snap.water >= snap.waterGoal ? 1 : 0)
    dayScores.push({ key, day, score, label: format(day, 'EEEE', { locale: ru }) })
  })

  ;(data.tasks || []).forEach(t => {
    if (t.done && t.doneAt) {
      const d = new Date(t.doneAt)
      if (d >= weekStart && d <= weekEnd) {
        const cat = t.category || 'other'
        categoryTime[cat] = (categoryTime[cat] || 0) + 1
      }
    }
  })

  const bestDay = dayScores.reduce((a, b) => (b.score > a.score ? b : a), dayScores[0])
  const avgMood = moodScores.length ? (moodScores.reduce((a, b) => a + b, 0) / moodScores.length).toFixed(1) : null

  const prevWeekSleep = []
  for (let i = 7; i < 14; i++) {
    const key = format(subDays(refDate, i), 'yyyy-MM-dd')
    const s = (data.sleepLog || []).find(e => e.date === key)
    if (s?.hours) prevWeekSleep.push(Number(s.hours))
  }
  const thisAvgSleep = sleepHours.length ? sleepHours.reduce((a, b) => a + b, 0) / sleepHours.length : null
  const prevAvgSleep = prevWeekSleep.length ? prevWeekSleep.reduce((a, b) => a + b, 0) / prevWeekSleep.length : null
  let sleepChange = null
  if (thisAvgSleep && prevAvgSleep) {
    sleepChange = Math.round(((thisAvgSleep - prevAvgSleep) / prevAvgSleep) * 100)
  }

  const topCategory = Object.entries(categoryTime).sort((a, b) => b[1] - a[1])[0]

  const insights = []
  if (tasksDone >= 10) insights.push(`Отличная неделя — ${tasksDone} задач выполнено!`)
  if (habitsDone >= 14) insights.push('Привычки на высоте — так держать!')
  if (sleepChange !== null && sleepChange < -10) insights.push(`Сон снизился на ${Math.abs(sleepChange)}%. Попробуй ложиться раньше.`)
  if (sleepChange !== null && sleepChange > 5) insights.push(`Сон улучшился на ${sleepChange}% — супер!`)
  if (avgMood && Number(avgMood) < 3) insights.push('Настроение было непростым — побалуй себя в выходные.')
  if (focusMinutes >= 120) insights.push(`${focusMinutes} минут фокуса — продуктивная неделя.`)

  return {
    id: weekKey,
    weekKey,
    weekLabel: `${format(weekStart, 'd MMM', { locale: ru })} — ${format(weekEnd, 'd MMM', { locale: ru })}`,
    generatedAt: new Date().toISOString(),
    tasksDone,
    tasksTotal,
    focusMinutes,
    habitsDone,
    waterDays,
    avgMood,
    sleepChange,
    bestDay: bestDay ? { label: bestDay.label, score: bestDay.score } : null,
    topCategory: topCategory ? { name: topCategory[0], count: topCategory[1] } : null,
    insights: insights.length ? insights : ['Новая неделя — новые возможности!'],
  }
}
