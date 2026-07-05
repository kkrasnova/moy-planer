import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import MonthCalendar from '../components/MonthCalendar'
import { format, isSameMonth, addMonths, subMonths } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../store/useStore'
import { useDayDetail } from '../context/DayDetailContext'

export default function MonthPlanner() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const data = useStore()
  const { openDay } = useDayDetail()

  const handleDayClick = (day) => {
    if (!isSameMonth(day, currentDate)) setCurrentDate(day)
    openDay(day)
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        kicker={format(currentDate, 'LLLL yyyy', { locale: ru })}
        title="Месяц"
        emoji="📅"
        subtitle="нажми на любой день — откроется полная карточка"
        action={(
          <div className="flex gap-2">
            <button type="button" onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="btn btn-secondary p-2">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => setCurrentDate(new Date())} className="btn btn-ghost text-sm">Сегодня</button>
            <button type="button" onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="btn btn-secondary p-2">
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      />

      <div className="card p-4">
        <MonthCalendar currentDate={currentDate} data={data} onDayClick={handleDayClick} />
      </div>
    </div>
  )
}
