import { useStore } from '../store/useStore'
import { checkTodayEnough } from '../lib/todayEnough'
import Card from './ui/Card'
import { Link } from 'react-router-dom'
import { Heart, PartyPopper } from 'lucide-react'

export default function TodayEnough() {
  const data = useStore()
  const status = checkTodayEnough(data)

  if (!status.enough) {
    return (
      <Card className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-sky/60 flex items-center justify-center text-2xl shrink-0">🎯</div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-ink">Режим «Сегодня достаточно»</p>
          <p className="text-secondary text-sm mt-0.5">{status.message}</p>
          <div className="flex gap-3 mt-2 text-xs text-muted">
            <span>Задачи: {status.doneToday}/{status.taskLimit}</span>
            <span>Привычки: {status.habitsDone}/{status.habitsTotal}</span>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-brand-sky/30 text-center py-6">
      <PartyPopper size={32} className="mx-auto text-emerald-500 mb-2" />
      <p className="font-display font-bold text-xl text-ink">Сегодня ты уже молодец</p>
      <p className="text-secondary mt-2 max-w-sm mx-auto">Можно отдыхать. Спокойная продуктивность — это тоже победа.</p>
      <div className="flex justify-center gap-4 mt-4">
        <Link to="/journal" className="btn btn-secondary text-sm flex items-center gap-2">
          <Heart size={14} /> Дневник
        </Link>
        <Link to="/mood" className="btn btn-secondary text-sm">Настроение</Link>
      </div>
    </Card>
  )
}
