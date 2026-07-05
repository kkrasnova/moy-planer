import { format, isToday, isYesterday, isTomorrow, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'

export function toDateKey(date) {
  const d = typeof date === 'string' ? parseISO(date.length === 10 ? `${date}T12:00:00` : date) : date
  return format(d, 'yyyy-MM-dd')
}

export function dayLabel(date) {
  if (isToday(date)) return 'Сегодня'
  if (isYesterday(date)) return 'Вчера'
  if (isTomorrow(date)) return 'Завтра'
  return format(date, 'EEEE', { locale: ru })
}

export function getDaySnapshot(data, dateKey) {
  const tasks = data.weeklyTasks?.[dateKey] || []
  const tasksDone = tasks.filter(t => t.done).length
  const habits = (data.habits || []).filter(h => h.active !== false)
  const habitIds = (data.habitLogs || {})[dateKey] || []
  const habitsDone = habitIds.length
  const water = (data.waterLog || {})[dateKey] || 0
  const waterGoal = data.waterGoal || 8
  const mood = (data.moods || []).find(m => m.date === dateKey)
  const focusSessions = (data.focusSessions || []).filter(s => s.date?.startsWith(dateKey))
  const focusMinutes = focusSessions.reduce((sum, s) => sum + (s.duration || 0), 0)
  const journal = (data.journal || []).filter(e => {
    if (!e.date) return false
    try { return format(new Date(e.date), 'yyyy-MM-dd') === dateKey } catch { return false }
  })
  const gratitude = (data.gratitude || []).filter(g => g.date === dateKey)
  const sleep = (data.sleepLog || []).find(e => e.date === dateKey)
  const note = (data.monthlyNotes || {})[dateKey] || ''

  return {
    dateKey,
    tasks,
    tasksDone,
    tasksTotal: tasks.length,
    habits,
    habitIds,
    habitsDone,
    habitsTotal: habits.length,
    water,
    waterGoal,
    mood,
    focusSessions,
    focusMinutes,
    journal,
    gratitude,
    sleep,
    note,
  }
}
