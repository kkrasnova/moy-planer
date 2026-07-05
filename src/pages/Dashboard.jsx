import { useState, useEffect } from 'react'
import { useStore, update } from '../store/useStore'
import { format, startOfWeek, addDays, isToday } from 'date-fns'
import { ru } from 'date-fns/locale'
import { CheckSquare, Lightbulb, Star, Flame, Zap, Target, Droplets, Heart, Trophy, Sparkles, Plus, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { celebrate, pop } from '../lib/celebrate'
import { WeeklyActivityChart, ProgressRings, HabitHeatmap } from '../components/DashboardCharts'
import Card, { CardHeader } from '../components/ui/Card'
import { useDayDetail } from '../context/DayDetailContext'
import MorningCheckIn from '../components/MorningCheckIn'
import TodayEnough from '../components/TodayEnough'
import DailyAIGuide from '../components/DailyAIGuide'
import { AICompanionTeaser } from '../components/AICompanionWidget'
import { getTodayMoodPlan } from '../lib/moodRecommendations'

const QUOTES = [
  'Каждый маленький шаг ведёт к большой цели',
  'Ты сильнее, чем думаешь',
  'Прогресс, а не совершенство',
  'Сегодня — лучший день для начала',
  'Маленькие привычки создают большие изменения',
]

function getGreeting() {
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Доброе утро'
  if (h >= 12 && h < 17) return 'Добрый день'
  if (h >= 17 && h < 22) return 'Добрый вечер'
  return 'Доброй ночи'
}

function LiveClock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="text-right">
      <p className="text-ink font-semibold text-3xl sm:text-4xl tabular-nums leading-none tracking-tight font-display">
        {format(time, 'HH:mm')}
        <span className="text-muted text-xl sm:text-2xl font-normal">:{format(time, 'ss')}</span>
      </p>
      <p className="text-muted text-xs font-medium mt-1.5 capitalize">{format(time, 'EEEE', { locale: ru })}</p>
    </div>
  )
}

function WaterWidget() {
  const data = useStore()
  const today = format(new Date(), 'yyyy-MM-dd')
  const glasses = (data.waterLog || {})[today] || 0
  const goal = data.waterGoal || 8

  const add = () => {
    const logs = data.waterLog || {}
    update({ waterLog: { ...logs, [today]: Math.min(goal, (logs[today] || 0) + 1) } })
  }

  return (
    <Card>
      <CardHeader title="Вода" subtitle={`${glasses} из ${goal} стаканов`} />
      <div className="flex gap-1.5 mb-4">
        {Array.from({ length: goal }, (_, i) => (
          <div key={i} className={`flex-1 h-9 rounded-xl transition-all ${i < glasses ? 'bg-brand-blue' : 'bg-brand-sky/50'}`} />
        ))}
      </div>
      <button onClick={add} className="btn btn-secondary w-full">+ Стакан воды</button>
    </Card>
  )
}

function MoodQuick() {
  const data = useStore()
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayMood = (data.moods || []).find(m => m.date === today)
  const moods = [
    { emoji: '😊', value: 4 }, { emoji: '😄', value: 5 }, { emoji: '😐', value: 3 },
    { emoji: '😔', value: 2 }, { emoji: '😤', value: 1 },
  ]

  const setMood = (m) => {
    const existing = (data.moods || []).filter(x => x.date !== today)
    update({ moods: [...existing, { id: Date.now(), date: today, score: m.value, mood: m.value, emoji: m.emoji }] })
  }

  const todayMoodScore = todayMood?.score ?? todayMood?.mood

  return (
    <Card>
      <CardHeader title="Настроение" subtitle="Как ты себя чувствуешь?" />
      <div className="flex gap-2">
        {moods.map(m => (
          <button key={m.value} onClick={() => setMood(m)}
            className={`flex-1 py-3 rounded-2xl text-xl transition-all hover:scale-105 ${
              todayMoodScore === m.value ? 'bg-brand-sky ring-2 ring-brand-blue scale-105' : 'bg-surface-muted'
            }`}>
            {m.emoji}
          </button>
        ))}
      </div>
    </Card>
  )
}

function QuickTask() {
  const data = useStore()
  const [v, setV] = useState('')
  const today = format(new Date(), 'yyyy-MM-dd')

  const add = () => {
    if (!v.trim()) return
    const tasks = data.weeklyTasks[today] || []
    update({ weeklyTasks: { ...data.weeklyTasks, [today]: [...tasks, { id: Date.now(), text: v.trim(), done: false }] } })
    setV('')
  }

  const todayTasks = data.weeklyTasks[today] || []
  const toggle = (id, el) => {
    const target = todayTasks.find(t => t.id === id)
    const willBeDone = target && !target.done
    const updated = todayTasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
    update({ weeklyTasks: { ...data.weeklyTasks, [today]: updated } })
    if (willBeDone && el) { pop(el); celebrate(el) }
  }

  return (
    <Card>
      <CardHeader
        title="План на сегодня"
        action={<Link to="/week" className="text-brand-blue text-xs font-bold hover:underline">Неделя →</Link>}
      />
      <div className="flex gap-2 mb-4">
        <input value={v} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Новая задача..."
          className="flex-1 rounded-xl px-4 py-2.5 text-sm bg-surface-muted border border-brand-sky/40 text-ink placeholder:text-muted focus:border-brand-blue transition-colors" />
        <button onClick={add} className="btn btn-primary px-4"><Plus size={16} /></button>
      </div>
      {todayTasks.length === 0 ? (
        <p className="text-muted text-sm text-center py-4">Задач пока нет</p>
      ) : (
        <ul className="space-y-1 max-h-44 overflow-y-auto">
          {todayTasks.slice(0, 8).map(task => (
            <li key={task.id} onClick={(e) => toggle(task.id, e.currentTarget)}
              className={`flex items-center gap-3 py-2.5 px-3 rounded-xl cursor-pointer hover:bg-surface-muted transition-colors ${task.done ? 'opacity-50' : ''}`}>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${task.done ? 'border-brand-blue bg-brand-blue' : 'border-brand-sky'}`}>
                {task.done && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
              <span className={`text-sm font-medium ${task.done ? 'line-through text-muted' : 'text-ink'}`}>{task.text}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function WeekOverview({ data }) {
  const { openDay } = useDayDetail()
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <Card>
      <CardHeader
        title="Эта неделя"
        action={<Link to="/week" className="text-brand-blue text-xs font-bold flex items-center gap-1">Неделя <ChevronRight size={12} /></Link>}
      />
      <p className="text-muted text-xs mb-3 -mt-2">Нажми на день — откроется карточка</p>
      <div className="week-strip">
        {days.map(day => {
          const key = format(day, 'yyyy-MM-dd')
          const dayTasks = data.weeklyTasks[key] || []
          const habitsCount = ((data.habitLogs || {})[key] || []).length
          const done = dayTasks.filter(t => t.done).length
          const total = dayTasks.length
          const pct = total ? (done / total) * 100 : 0
          const todayDay = isToday(day)
          return (
            <button key={key} type="button" onClick={() => openDay(day)} className="flex flex-col items-center gap-1.5 group day-picker-btn">
              <span className="text-muted text-[10px] font-bold uppercase">{format(day, 'EEEEE', { locale: ru })}</span>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-extrabold transition-all group-hover:scale-105 ${
                todayDay ? 'bg-brand-blue text-white shadow-md' : 'bg-surface-muted text-secondary group-hover:bg-brand-sky/50'
              }`}>
                {format(day, 'd')}
              </div>
              <div className="w-full h-1 rounded-full bg-brand-sky/50 overflow-hidden">
                <div className="h-full progress-bar" style={{ width: `${pct}%` }} />
              </div>
              {(total > 0 || habitsCount > 0) && (
                <span className="text-[9px] font-bold text-muted">{done}/{total || 0} · 🔥{habitsCount}</span>
              )}
            </button>
          )
        })}
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const data = useStore()
  const { openDay } = useDayDetail()
  const today = new Date()
  const todayKey = format(today, 'yyyy-MM-dd')
  const todayTasks = data.weeklyTasks[todayKey] || []
  const mainTasks = data.tasks || []
  const activeHabits = (data.habits || []).filter(h => h.active !== false)
  const todayHabitsLogged = activeHabits.filter(h => ((data.habitLogs || {})[todayKey] || []).includes(h.id)).length
  const glasses = (data.waterLog || {})[todayKey] || 0
  const level = data.level || 1
  const xp = data.xp || 0
  const xpForNext = level * 100
  const xpPct = Math.min(100, (xp % xpForNext) / xpForNext * 100)

  const quote = QUOTES[today.getDate() % QUOTES.length]
  const moodPlan = getTodayMoodPlan(data, todayKey)
  const stats = [
    { icon: CheckSquare, label: 'Задачи', value: `${mainTasks.filter(t => t.done).length}/${mainTasks.length}`, to: '/tasks', bg: '#3285FF' },
    { icon: Flame, label: 'Привычки', value: `${todayHabitsLogged}/${activeHabits.length}`, to: '/habits', bg: '#FD5700' },
    { icon: Droplets, label: 'Вода', value: `${glasses}/${data.waterGoal || 8}`, to: '/water', bg: '#5B9FFF' },
    { icon: Lightbulb, label: 'Идеи', value: (data.ideas || []).length, to: '/ideas', bg: '#FED0B9', dark: true },
    { icon: Star, label: 'Мечты', value: (data.dreams || []).length, to: '/dreams', bg: '#C8E1FE', dark: true },
    { icon: Zap, label: 'Фокус', value: (data.focusSessions || []).filter(s => s.date?.startsWith(todayKey)).length, to: '/focus', bg: '#2568cc' },
  ]

  return (
    <div className="space-y-6 animate-fade-up">
      <MorningCheckIn />

      <AICompanionTeaser />

      <DailyAIGuide />

      {moodPlan?.message && (
        <Card className="border-l-4 border-brand-blue">
          <p className="text-xs font-bold text-brand-blue uppercase tracking-wide">{moodPlan.title}</p>
          <p className="text-secondary text-sm mt-1">{moodPlan.message}</p>
        </Card>
      )}

      <TodayEnough />

      <div className="dash-hero">
        <div className="relative z-10 min-w-0">
          <p className="dash-hero-date">{format(today, 'EEEE, d MMMM', { locale: ru })}</p>
          <h1 className="dash-hero-title">
            {getGreeting()}, {data.profile?.name?.split(' ')[0] || 'друг'} {data.profile?.avatar || '✨'}
          </h1>
          <p className="text-secondary mt-3 text-[15px] max-w-md leading-relaxed">{quote}</p>
          <div className="mt-5 flex items-center gap-3 flex-wrap">
            <div className="badge bg-brand-sky/60 text-ink">{todayTasks.filter(t => t.done).length} задач сегодня</div>
            <div className="badge bg-brand-peach/50 text-ink">Уровень {level}</div>
          </div>
        </div>
        <div className="relative z-10 shrink-0">
          <LiveClock />
        </div>
      </div>

      <div className="dash-stat-grid">
        {stats.map(s => (
          <Link key={s.to} to={s.to} className="dash-stat">
            <div className="dash-stat-icon" style={{ background: s.bg, color: s.dark ? '#0F172A' : '#fff' }}>
              <s.icon size={18} strokeWidth={2.2} style={{ color: s.dark ? '#0F172A' : '#fff' }} />
            </div>
            <p className="dash-stat-label">{s.label}</p>
            <p className="dash-stat-value">{s.value}</p>
          </Link>
        ))}
      </div>

      <Card className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-white text-lg shrink-0"
          style={{ background: 'linear-gradient(135deg, #3285FF, #FD5700)' }}>
          {level}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between text-xs font-bold mb-2">
            <span className="text-secondary">Уровень {level}</span>
            <span className="text-brand-blue">{xp % xpForNext} / {xpForNext} XP</span>
          </div>
          <div className="h-2.5 rounded-full bg-brand-sky/50 overflow-hidden">
            <div className="xp-bar h-full" style={{ width: `${xpPct}%` }} />
          </div>
        </div>
        <Trophy size={20} className="text-brand-orange shrink-0" />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2"><WeeklyActivityChart data={data} /></div>
        <ProgressRings data={data} />
      </div>

      <HabitHeatmap data={data} onDayClick={openDay} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <WeekOverview data={data} />
        <QuickTask />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <MoodQuick />
        <WaterWidget />
      </div>

      <Card>
        <CardHeader title="Быстрый доступ" subtitle="Переходы в один клик" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: '/ai-coach', emoji: '🧠', label: 'AI Life OS' },
            { to: '/life-tree', emoji: '🌳', label: 'Дерево' },
            { to: '/challenges', emoji: '🏆', label: 'Челлендж' },
            { to: '/weekly-review', emoji: '📊', label: 'Неделя' },
            { to: '/journal', emoji: '📔', label: 'Дневник' },
            { to: '/affirmations', emoji: '✨', label: 'Аффирм.' },
            { to: '/sleep', emoji: '😴', label: 'Сон' },
            { to: '/finance', emoji: '💰', label: 'Финансы' },
            { to: '/workouts', emoji: '🏋️', label: 'Спорт' },
            { to: '/reading', emoji: '📚', label: 'Книги' },
            { to: '/bucket', emoji: '🎯', label: 'Цели' },
            { to: '/stats', emoji: '📈', label: 'Статы' },
            { to: '/time-capsule', emoji: '💌', label: 'Капсула' },
            { to: '/dream-map', emoji: '🗺️', label: 'Карта' },
            { to: '/adhd', emoji: '🧠', label: 'ADHD' },
            { to: '/social', emoji: '👥', label: 'Друзья' },
          ].map(item => (
            <Link key={item.to} to={item.to}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-surface-muted hover:bg-brand-sky/40 transition-all hover:-translate-y-0.5">
              <span className="text-2xl">{item.emoji}</span>
              <span className="text-[11px] font-bold text-secondary">{item.label}</span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}
