import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format, subDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Droplets, Plus, Minus, Target, TrendingUp } from 'lucide-react'

const SIZES = [
  { label: '150мл', glasses: 0.5, emoji: '🥛' },
  { label: '250мл', glasses: 1, emoji: '🥤' },
  { label: '400мл', glasses: 1.5, emoji: '🍶' },
  { label: '500мл', glasses: 2, emoji: '💧' },
]

export default function WaterTracker() {
  const data = useStore()
  const today = format(new Date(), 'yyyy-MM-dd')
  const goal = data.waterGoal || 8
  const waterLog = data.waterLog || {}
  const glasses = waterLog[today] || 0
  const pct = Math.min(100, (glasses / goal) * 100)

  const [newGoal, setNewGoal] = useState(goal)

  const add = (amount = 1) => {
    const next = Math.max(0, (waterLog[today] || 0) + amount)
    update({ waterLog: { ...waterLog, [today]: next } })
  }

  const saveGoal = () => {
    update({ waterGoal: Number(newGoal) })
  }

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd')
    return { date: d, glasses: waterLog[d] || 0 }
  })

  const streak = (() => {
    let s = 0
    let d = new Date()
    while (true) {
      const key = format(d, 'yyyy-MM-dd')
      if ((waterLog[key] || 0) >= goal) { s++; d = new Date(d.getTime() - 86400000) } else break
    }
    return s
  })()

  const fillColor = pct >= 100 ? '#22c55e' : pct >= 75 ? '#38bdf8' : pct >= 50 ? '#818cf8' : '#8b5cf6'

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Вода" emoji="💧" subtitle="держи баланс" />

      {/* Main circle */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative w-48 h-48 mb-4">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
            <circle cx="100" cy="100" r="85" fill="none"
              stroke={fillColor}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 85}
              strokeDashoffset={2 * Math.PI * 85 * (1 - pct / 100)}
              className="transition-all duration-700"
              style={{ filter: `drop-shadow(0 0 8px ${fillColor}60)` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl mb-1">💧</span>
            <p className="text-white font-bold text-2xl">{glasses}</p>
            <p className="text-white/40 text-sm">из {goal} стаканов</p>
            <p className="text-white/30 text-xs">{Math.round(glasses * 250)} мл</p>
          </div>
        </div>

        {pct >= 100 && (
          <div className="glass rounded-xl px-4 py-2 text-center animate-bounce-in mb-3" style={{ background: 'rgba(34,197,94,0.15)' }}>
            <p className="text-green-300 text-sm font-medium">🎉 Цель достигнута!</p>
          </div>
        )}

        {/* Quick add buttons */}
        <div className="flex gap-3 flex-wrap justify-center">
          {SIZES.map(s => (
            <button key={s.label} onClick={() => add(s.glasses)}
              className="glass rounded-xl px-4 py-2.5 text-center hover:bg-blue-500/20 transition-all hover:scale-105 group">
              <div className="text-xl mb-0.5">{s.emoji}</div>
              <p className="text-white/50 text-xs">{s.label}</p>
            </button>
          ))}
        </div>

        <div className="flex gap-3 mt-4">
          <button onClick={() => add(-1)} className="w-12 h-12 rounded-full glass flex items-center justify-center text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all">
            <Minus size={18} />
          </button>
          <button onClick={() => add(1)} className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white shadow-lg hover:scale-110 transition-all glow-blue">
            <Plus size={20} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="glass rounded-2xl p-4 text-center">
          <Target size={16} className="text-blue-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{goal}</p>
          <p className="text-white/40 text-xs">Цель</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Droplets size={16} className="text-cyan-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{Math.round(glasses * 250)}</p>
          <p className="text-white/40 text-xs">мл сегодня</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <TrendingUp size={16} className="text-green-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{streak}</p>
          <p className="text-white/40 text-xs">Дней подряд</p>
        </div>
      </div>

      {/* 7-day chart */}
      <div className="glass rounded-2xl p-4 mb-5">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Последние 7 дней</p>
        <div className="flex items-end gap-2 h-16">
          {last7.map(({ date, glasses: g }) => {
            const pct = goal > 0 ? Math.min(100, (g / goal) * 100) : 0
            const reached = g >= goal
            return (
              <div key={date} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t-lg transition-all duration-700" style={{
                  height: `${Math.max(4, pct)}%`,
                  background: reached ? 'rgba(34,197,94,0.7)' : g > 0 ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.06)'
                }} />
                <p className="text-white/25 text-xs">{format(new Date(date + 'T00:00'), 'EE', { locale: ru })}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Goal settings */}
      <div className="glass rounded-2xl p-4">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Настройка цели</p>
        <div className="flex items-center gap-3">
          <input type="range" min={4} max={16} step={1} value={newGoal}
            onChange={e => setNewGoal(Number(e.target.value))}
            className="flex-1 h-2 rounded-full" />
          <span className="text-white font-bold w-16 text-center">{newGoal} ст.</span>
          <button onClick={saveGoal} className="px-4 py-2 bg-blue-500/30 hover:bg-blue-500/50 text-blue-300 rounded-xl text-sm transition-colors">
            Сохранить
          </button>
        </div>
        <p className="text-white/25 text-xs mt-2 text-center">≈ {newGoal * 250} мл в день</p>
      </div>
    </div>
  )
}
