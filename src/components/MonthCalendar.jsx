import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isToday, isSameMonth } from 'date-fns'
import { ru } from 'date-fns/locale'

const WEEK_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export default function MonthCalendar({ currentDate, data, onDayClick, hint = 'Нажми на день — откроется полная карточка с задачами, привычками и статистикой' }) {
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: calStart, end: calEnd })

  return (
    <div className="month-calendar">
      {hint && <p className="month-calendar-hint">{hint}</p>}
      <div className="grid grid-cols-7 mb-2">
        {WEEK_DAYS.map(d => (
          <div key={d} className="text-center text-muted text-xs py-2 font-bold uppercase">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map(day => {
          const key = format(day, 'yyyy-MM-dd')
          const tasks = data.weeklyTasks?.[key] || []
          const habits = ((data.habitLogs || {})[key] || []).length
          const done = tasks.filter(t => t.done).length
          const inMonth = isSameMonth(day, currentDate)
          const hasNote = Boolean((data.monthlyNotes || {})[key])
          const mood = (data.moods || []).find(m => m.date === key)
          const water = (data.waterLog || {})[key] || 0

          return (
            <button
              key={key}
              type="button"
              onClick={() => onDayClick(day)}
              className={`month-cal-day ${inMonth ? '' : 'month-cal-day-outside'} ${isToday(day) ? 'month-cal-day-today' : ''}`}
              aria-label={`Открыть ${format(day, 'd MMMM yyyy', { locale: ru })}`}
            >
              <span className="month-cal-day-num">{format(day, 'd')}</span>
              <div className="month-cal-day-dots">
                {tasks.length > 0 && <span className="month-cal-dot month-cal-dot-task" title={`${done}/${tasks.length} задач`} />}
                {habits > 0 && <span className="month-cal-dot month-cal-dot-habit" title={`${habits} привычек`} />}
                {water > 0 && <span className="month-cal-dot month-cal-dot-water" title={`${water} воды`} />}
                {mood && <span className="text-[10px] leading-none">{mood.emoji}</span>}
                {hasNote && <span className="text-[9px]">📝</span>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
