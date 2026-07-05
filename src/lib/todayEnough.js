import { format } from 'date-fns'

export function checkTodayEnough(data) {
  const todayKey = format(new Date(), 'yyyy-MM-dd')
  const plan = (data.dailyPlans || {})[todayKey]
  const taskLimit = plan?.taskLimit || 3

  const weekly = (data.weeklyTasks || {})[todayKey] || []
  const main = (data.tasks || []).filter(t => !t.done && (!t.deadline || t.deadline <= todayKey))
  const todayTasks = [...weekly, ...main.slice(0, taskLimit)]
  const doneToday = weekly.filter(t => t.done).length + (data.tasks || []).filter(t => t.done && t.doneAt?.startsWith(todayKey)).length

  const activeHabits = (data.habits || []).filter(h => h.active !== false)
  const habitsDone = ((data.habitLogs || {})[todayKey] || []).length
  const habitsPct = activeHabits.length ? habitsDone / activeHabits.length : 1

  const priorityDone = weekly.filter(t => t.priority === 'high' && t.done).length
  const priorityTotal = weekly.filter(t => t.priority === 'high').length
  const mainDone = Math.min(doneToday, taskLimit)
  const tasksEnough = mainDone >= Math.min(taskLimit, Math.max(todayTasks.length, taskLimit)) || (weekly.length > 0 && weekly.every(t => t.done))

  const enough = (tasksEnough || (weekly.length === 0 && doneToday >= 1)) && habitsPct >= 0.5

  return {
    enough,
    doneToday,
    taskLimit,
    habitsDone,
    habitsTotal: activeHabits.length,
    habitsPct,
    priorityDone,
    priorityTotal,
    message: enough
      ? 'Сегодня ты уже молодец. Можно отдыхать.'
      : `Ещё ${Math.max(0, taskLimit - mainDone)} главных задач — и день закрыт.`,
  }
}
