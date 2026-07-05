import { useStore } from '../store/useStore'
import { useDayDetail } from '../context/DayDetailContext'
import { format, subDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import { TrendingUp, Trophy, Zap, Flame, Star, Target, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { WeeklyActivityChart, ProgressRings, HabitHeatmap } from '../components/DashboardCharts'

function StatRow({ label, value, icon: Icon, color, max, to }) {
  const pct = max ? Math.min(100, (typeof value === 'number' ? value : 0) / max * 100) : 0
  return (
    <Link to={to || '#'} className="glass rounded-2xl p-4 card-hover block">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={14} className="text-white" />
        </div>
        <span className="text-white/60 text-sm">{label}</span>
        <span className="ml-auto text-white font-bold">{value}</span>
      </div>
      {max > 0 && (
        <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
          <div className="progress-bar h-full" style={{ width: `${pct}%` }} />
        </div>
      )}
    </Link>
  )
}

function MoodChart({ data }) {
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = subDays(new Date(), 13 - i)
    const key = format(d, 'yyyy-MM-dd')
    const mood = (data.moods || []).find(m => m.date === key)
    return { key, d, mood }
  })
  const moodColors = { 5: '#fbbf24', 4: '#34d399', 3: '#818cf8', 2: '#60a5fa', 1: '#f87171' }
  const moodEmojis = { 5: '😄', 4: '😊', 3: '😐', 2: '😔', 1: '😤' }
  return (
    <div className="glass rounded-2xl p-4">
      <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Настроение за 14 дней</p>
      <div className="flex items-end gap-1 h-14 mb-2">
        {last14.map(({ key, mood }) => (
          <div key={key} className="flex-1 rounded-t-lg transition-all duration-700" style={{
            height: mood ? `${(mood.mood / 5) * 100}%` : '8px',
            background: mood ? `${moodColors[mood.mood]}55` : 'rgba(255,255,255,0.04)',
            border: mood ? `1px solid ${moodColors[mood.mood]}44` : '1px solid rgba(255,255,255,0.05)',
            minHeight: '8px'
          }} />
        ))}
      </div>
      <div className="flex justify-between">
        {last14.map(({ key, mood }) => (
          <div key={key} className="flex-1 text-center">
            {mood && <span className="text-xs">{moodEmojis[mood.mood]}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Stats() {
  const data = useStore()
  const { openDay } = useDayDetail()
  const today = format(new Date(), 'yyyy-MM-dd')
  const doneTasks = Object.values(data.weeklyTasks || {}).flat().filter(t => t.done).length
  const totalTasks = Object.values(data.weeklyTasks || {}).flat().length
  const habits = (data.habits || []).length
  const totalFocus = (data.focusSessions || []).reduce((s, f) => s + f.duration, 0)
  const ideas = (data.ideas || []).length
  const dreams = (data.dreams || []).length
  const journal = (data.journal || []).length
  const workouts = (data.workouts || []).length

  const maxStreak = Math.max(0, ...(data.habits || []).map(h => {
    let s = 0; let d = new Date()
    while (true) {
      const key = format(d, 'yyyy-MM-dd')
      if (((data.habitLogs || {})[key] || []).includes(h.id)) { s++; d = new Date(d.getTime() - 86400000) } else break
    }
    return s
  }))

  const level = data.level || 1
  const xp = data.xp || 0
  const xpForNext = level * 100

  const achievements = [
    { emoji: '🔥', label: 'Первая привычка', unlocked: habits > 0 },
    { emoji: '✍️', label: 'Дневник', unlocked: journal > 0 },
    { emoji: '💪', label: 'Тренировка', unlocked: workouts > 0 },
    { emoji: '🎯', label: '10 задач', unlocked: doneTasks >= 10 },
    { emoji: '⚡', label: '5 фокус-сессий', unlocked: (data.focusSessions || []).length >= 5 },
    { emoji: '🌟', label: 'Стрик 7 дней', unlocked: maxStreak >= 7 },
    { emoji: '💧', label: 'Норма воды', unlocked: (data.waterLog || {})[today] >= (data.waterGoal || 8) },
    { emoji: '📚', label: '3 идеи', unlocked: ideas >= 3 },
    { emoji: '🦋', label: '5 мечт', unlocked: dreams >= 5 },
    { emoji: '👑', label: 'Уровень 2', unlocked: level >= 2 },
  ]

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <PageHeader kicker="твой прогресс" title="Статистика" emoji="📊" subtitle="как ты растёшь" />

      {/* Level */}
      <div className="glass rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, rgba(251,191,36,0.12), rgba(224,72,154,0.08))' }}>
        <div className="flex items-center gap-4 mb-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {level}
          </div>
          <div className="flex-1">
            <p className="text-white font-bold text-lg">Уровень {level}</p>
            <p className="text-white/40 text-sm">{xp} XP заработано</p>
          </div>
          <Trophy size={24} className="text-yellow-400/60 animate-float" />
        </div>
        <div className="h-3 bg-white/8 rounded-full overflow-hidden">
          <div className="xp-bar h-full" style={{ width: `${(xp % xpForNext) / xpForNext * 100}%` }} />
        </div>
        <p className="text-white/25 text-xs mt-2 text-center">До уровня {level + 1}: {xpForNext - (xp % xpForNext)} XP</p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><WeeklyActivityChart data={data} /></div>
        <ProgressRings data={data} />
      </div>
      <HabitHeatmap data={data} onDayClick={openDay} />

      {(data.moods || []).length > 0 && <MoodChart data={data} />}

      <div className="space-y-2.5">
        <StatRow label="Задачи выполнено" value={doneTasks} icon={Target} color="bg-green-500/30" max={Math.max(doneTasks, 1)} to="/tasks" />
        <StatRow label="Фокус-минут" value={totalFocus} icon={Zap} color="bg-emerald-500/30" max={500} to="/focus" />
        <StatRow label="Макс. стрик привычки" value={`${maxStreak} дн`} icon={Flame} color="bg-orange-500/30" to="/habits" />
        <StatRow label="Идей записано" value={ideas} icon={Star} color="bg-yellow-500/30" max={50} to="/ideas" />
        <StatRow label="Записей в дневнике" value={journal} icon={BookOpen} color="bg-violet-500/30" max={100} to="/journal" />
        <StatRow label="Тренировок" value={workouts} icon={TrendingUp} color="bg-red-500/30" max={50} to="/workouts" />
      </div>

      <div className="glass rounded-2xl p-4 mt-4">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Достижения</p>
        <div className="grid grid-cols-5 gap-2">
          {achievements.map((a, i) => (
            <div key={i} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${a.unlocked ? 'bg-white/10' : 'opacity-25 grayscale'}`}
              title={a.label}>
              <span className="text-2xl">{a.emoji}</span>
              <span className="text-white/35 text-xs text-center leading-tight" style={{ fontSize: '10px' }}>{a.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
