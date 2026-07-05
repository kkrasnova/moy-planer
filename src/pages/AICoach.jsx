import { useState } from 'react'
import { useStore, update, getStoreData } from '../store/useStore'
import { generatePlan, applyPlan } from '../lib/aiCoach'
import PageHeader from '../components/PageHeader'
import { Sparkles, CheckCircle2, Brain, BookOpen, Wallet, Users, ListChecks, Calendar, ChevronRight, ChevronDown, Map, Loader2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Link } from 'react-router-dom'

const EXAMPLES = [
  'Я хочу открыть бизнес через 2 года',
  'Запустить онлайн-школу за 6 месяцев',
  'Подготовиться к экзамену за 3 месяца',
  'Хочу купить Brabus через 2 года',
  'Выйти на доход 3000€/мес за 1 год',
]

const PILLARS = [
  { key: 'skills', icon: Brain, label: 'Навыки', color: 'text-violet-400', bg: 'bg-violet-500/15' },
  { key: 'books', icon: BookOpen, label: 'Книги', color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
  { key: 'money', icon: Wallet, label: 'Деньги', color: 'text-amber-400', bg: 'bg-amber-500/15' },
  { key: 'network', icon: Users, label: 'Знакомства', color: 'text-pink-400', bg: 'bg-pink-500/15' },
]

const TYPE_ICON = { task: '✅', milestone: '🎯', review: '📊', skill: '🧠', book: '📖', network: '🤝', money: '💰' }

function fmtDate(d) {
  if (!d) return null
  try { return format(parseISO(d.length === 10 ? `${d}T12:00:00` : d), 'd MMM yyyy', { locale: ru }) } catch { return d }
}

function MonthBlock({ month, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="glass rounded-xl overflow-hidden">
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left">
        {open ? <ChevronDown size={16} className="text-violet-400 shrink-0" /> : <ChevronRight size={16} className="text-white/30 shrink-0" />}
        <div className="flex-1 min-w-0">
          <p className="text-white font-medium text-sm">{month.label}</p>
          <p className="text-white/40 text-xs">{month.taskCount} задач · {month.theme}</p>
        </div>
        <span className="text-violet-400 text-xs font-bold shrink-0">М{month.index}</span>
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-1 max-h-64 overflow-y-auto border-t border-white/5">
          {month.tasks.map((t, i) => (
            <div key={i} className="flex items-start gap-2 py-1.5 text-xs">
              <span className="shrink-0">{TYPE_ICON[t.type] || '·'}</span>
              <span className="text-white/70 flex-1">{t.title}</span>
              <span className="text-white/25 shrink-0">{fmtDate(t.date)?.split(' ').slice(0, 2).join(' ')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StrategicBrief({ plan, applied, autoApplied }) {
  const [tab, setTab] = useState('timeline')
  const stats = plan.stats || {}

  return (
    <div className="space-y-5 animate-fade-up">
      {(applied || autoApplied) && (
        <div className="glass-md rounded-2xl p-4 border border-emerald-500/30 bg-emerald-500/10 flex items-start gap-3">
          <CheckCircle2 size={22} className="text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-emerald-300 font-medium text-sm">{stats.totalTasks} задач уже разложены по дням</p>
            <p className="text-white/50 text-xs mt-1">
              Открой <Link to="/week" className="text-violet-400 hover:underline">планировщик недели</Link> — сегодняшние шаги уже там
            </p>
          </div>
        </div>
      )}
      <div className="glass-md rounded-2xl p-6 relative overflow-hidden border border-violet-500/30">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/25 via-purple-600/15 to-transparent" />
        <div className="relative z-10">
          <p className="text-violet-300 text-xs font-bold uppercase tracking-widest mb-2">От А до финальной точки</p>
          <h2 className="text-white font-bold text-xl sm:text-2xl leading-snug">{plan.vision}</h2>
          <p className="text-white/50 text-sm mt-2">{plan.summary}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5">
            {[
              { val: stats.totalTasks || plan.scheduledTasks?.length || 0, label: 'задач' },
              { val: stats.totalWeeks || '—', label: 'недель' },
              { val: stats.totalMonths || '—', label: 'месяцев' },
              { val: stats.milestoneCount || 0, label: 'milestones' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-xl p-3 text-center">
                <p className="text-white font-bold text-2xl">{s.val}</p>
                <p className="text-white/40 text-[10px] uppercase tracking-wide">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {plan.phases?.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3 flex items-center gap-2"><Map size={12} /> Фазы пути</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {plan.phases.map((ph, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-white font-medium text-sm">{ph.name}</p>
                <p className="text-violet-400 text-[10px] mt-0.5">нед {ph.weekStart}–{ph.weekEnd}</p>
                <p className="text-white/30 text-[10px] mt-1">{ph.taskCount} задач</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'timeline', label: '📅 Календарь' },
          { id: 'overview', label: 'Обзор' },
          ...PILLARS.map(p => ({ id: p.key, label: p.label })),
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${tab === t.id ? 'bg-violet-500 text-white' : 'glass text-white/50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'timeline' && (
        <div className="space-y-2">
          <p className="text-white/40 text-xs px-1">Каждый месяц расписан · задачи уже в планировщике недели</p>
          {(plan.months || []).map((m, i) => (
            <MonthBlock key={m.key} month={m} defaultOpen={i < 2} />
          ))}
        </div>
      )}

      {tab === 'overview' && (
        <div className="grid grid-cols-2 gap-3">
          {PILLARS.map(p => {
            const count = (plan.scheduledTasks || []).filter(t => t.pillar === p.key || (p.key === 'skills' && t.type === 'skill') || (p.key === 'books' && t.type === 'book') || (p.key === 'money' && t.type === 'money') || (p.key === 'network' && t.type === 'network')).length
            const Icon = p.icon
            return (
              <button key={p.key} onClick={() => setTab(p.key)} className={`glass rounded-2xl p-4 text-left hover:bg-white/10 ${p.bg}`}>
                <Icon size={20} className={`${p.color} mb-2`} />
                <p className="text-white font-medium text-sm">{p.label}</p>
                <p className="text-white/40 text-xs mt-1">{count || (plan[p.key]?.length || 0)} в календаре</p>
              </button>
            )
          })}
          <div className="glass rounded-2xl p-4 col-span-2">
            <ListChecks size={20} className="text-blue-400 mb-2" />
            <p className="text-white font-medium text-sm">Все шаги</p>
            <p className="text-white/40 text-xs mt-1">{stats.totalTasks} задач от сегодня до финала</p>
          </div>
        </div>
      )}

      {PILLARS.map(p => tab === p.key && (
        <div key={p.key} className="space-y-2 max-h-80 overflow-y-auto">
          {(plan.scheduledTasks || []).filter(t =>
            t.pillar === p.key || (p.key === 'skills' && t.type === 'skill') || (p.key === 'books' && t.type === 'book') || (p.key === 'money' && t.type === 'money') || (p.key === 'network' && t.type === 'network')
          ).map((t, i) => (
            <div key={i} className="glass rounded-xl p-3 flex items-start gap-2 text-sm">
              <span className="text-white/30 text-xs w-14 shrink-0">{fmtDate(t.date)?.split(' ').slice(0, 2).join(' ')}</span>
              <span className="text-white/80">{t.title}</span>
            </div>
          ))}
          {(plan[p.key] || []).map((item, i) => (
            <div key={`base-${i}`} className="glass rounded-xl p-3 opacity-60 text-sm text-white/60">{item.title || item.name}</div>
          ))}
        </div>
      ))}

      <Link to="/week"
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 text-white py-4 rounded-xl font-bold text-base hover:opacity-90 transition-opacity shadow-xl shadow-violet-500/20">
        <Calendar size={20} /> Перейти к задачам на этой неделе
      </Link>
      <p className="text-center text-white/30 text-xs leading-relaxed">
        Все {stats.totalTasks} задач уже в{' '}
        <Link to="/week" className="text-violet-400 hover:underline">неделе</Link>,{' '}
        <Link to="/tasks" className="text-violet-400 hover:underline">задачах</Link>,{' '}
        <Link to="/dreams" className="text-violet-400 hover:underline">мечтах</Link>,{' '}
        <Link to="/month" className="text-violet-400 hover:underline">месяце</Link>
      </p>
    </div>
  )
}

export default function AICoach() {
  const data = useStore()
  const [prompt, setPrompt] = useState('')
  const [plan, setPlan] = useState(null)
  const [applied, setApplied] = useState(false)
  const [loading, setLoading] = useState(false)

  const analyze = () => {
    setLoading(true)
    setPlan(null)
    setApplied(false)
    setTimeout(() => {
      const p = generatePlan(prompt)
      if (p) {
        setPlan(p)
        update(applyPlan(p, getStoreData()))
        setApplied(true)
      }
      setLoading(false)
    }, 400)
  }

  const pastStrategies = (data.strategies || []).slice(-3).reverse()

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        kicker="от точки А до финала"
        title="AI Life OS"
        emoji="🧠"
        subtitle="полная стратегия · каждый день расписан"
      />

      <div className="glass-md rounded-2xl p-5 space-y-4 border border-violet-500/20">
        <p className="text-white/70 text-sm leading-relaxed">
          Напиши большую цель — AI сразу построит и <strong className="text-white">разложит по дням</strong> полный путь: каждую неделю, навыки, книги, деньги, знакомства — до финала.
        </p>
        <textarea value={prompt} onChange={e => setPrompt(e.target.value)}
          placeholder="Я хочу открыть бизнес через 2 года..."
          rows={3}
          className="w-full bg-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 border border-white/20 text-sm resize-none focus:border-violet-400/50 transition-colors"
        />
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map(ex => (
            <button key={ex} onClick={() => setPrompt(ex)}
              className="text-xs px-3 py-1.5 rounded-full bg-violet-500/15 text-violet-300 hover:bg-violet-500/25 transition-colors">
              {ex}
            </button>
          ))}
        </div>
        <button onClick={analyze} disabled={!prompt.trim() || loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 text-white py-3.5 rounded-xl font-medium hover:opacity-90 disabled:opacity-40 transition-opacity">
          {loading ? <><Loader2 size={18} className="animate-spin" /> Строю и разкладываю по дням...</> : <><Sparkles size={18} /> Построить и разложить по дням</>}
        </button>
      </div>

      {plan && <StrategicBrief plan={plan} applied={applied} autoApplied />}

      {pastStrategies.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <p className="text-white/40 text-xs uppercase mb-3">Активные стратегии</p>
          {pastStrategies.map(s => (
            <div key={s.id} className="py-2 border-b border-white/5 last:border-0">
              <p className="text-white/80 text-sm font-medium">{s.vision}</p>
              <p className="text-white/30 text-xs">{s.horizon} · {s.stats?.totalTasks || s.scheduledTasks?.length} задач</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
