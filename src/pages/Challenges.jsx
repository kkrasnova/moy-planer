import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { format, differenceInDays } from 'date-fns'
import PageHeader from '../components/PageHeader'
import { Plus, Trophy, Flame, Trash2 } from 'lucide-react'

const PRESETS = [
  { title: '30 дней без сахара', target: 30, unit: 'days', emoji: '🍬' },
  { title: '100 дней английского', target: 100, unit: 'days', emoji: '🇬🇧' },
  { title: '50 тренировок', target: 50, unit: 'count', emoji: '💪' },
  { title: '365 дней привычек', target: 365, unit: 'days', emoji: '🔥' },
]

export default function Challenges() {
  const data = useStore()
  const challenges = data.challenges || []
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [target, setTarget] = useState(30)
  const todayKey = format(new Date(), 'yyyy-MM-dd')

  const addPreset = (p) => {
    update({
      challenges: [...challenges, {
        id: Date.now(),
        title: p.title,
        target: p.target,
        progress: 0,
        unit: p.unit,
        emoji: p.emoji,
        startDate: todayKey,
        active: true,
      }],
    })
  }

  const addCustom = () => {
    if (!title.trim()) return
    update({
      challenges: [...challenges, {
        id: Date.now(),
        title: title.trim(),
        target,
        progress: 0,
        unit: 'days',
        emoji: '🎯',
        startDate: todayKey,
        active: true,
      }],
    })
    setTitle('')
    setAdding(false)
  }

  const increment = (id) => {
    update({
      challenges: challenges.map(c => {
        if (c.id !== id) return c
        const next = Math.min(c.target, (c.progress || 0) + 1)
        return { ...c, progress: next, active: next < c.target }
      }),
    })
  }

  const remove = (id) => update({ challenges: challenges.filter(c => c.id !== id) })

  const active = challenges.filter(c => c.active !== false && (c.progress || 0) < c.target)
  const completed = challenges.filter(c => (c.progress || 0) >= c.target)

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader kicker={`${completed.length} завершено`} title="Челленджи" emoji="🏆" subtitle="30 · 100 · 365 дней"
        action={(
          <button onClick={() => setAdding(true)} className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-medium">
            <Plus size={16} /> Свой
          </button>
        )}
      />

      <div className="grid grid-cols-2 gap-3">
        {PRESETS.filter(p => !challenges.some(c => c.title === p.title)).map(p => (
          <button key={p.title} onClick={() => addPreset(p)}
            className="glass rounded-2xl p-4 text-left hover:bg-white/10 transition-colors">
            <span className="text-2xl">{p.emoji}</span>
            <p className="text-white font-medium text-sm mt-2">{p.title}</p>
            <p className="text-white/30 text-xs mt-1">+ Добавить</p>
          </button>
        ))}
      </div>

      {adding && (
        <div className="glass rounded-2xl p-4 space-y-3">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Название челленджа..." autoFocus
            className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
          <input type="number" value={target} onChange={e => setTarget(Number(e.target.value))} min={1}
            className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
          <div className="flex gap-2">
            <button onClick={addCustom} className="flex-1 bg-orange-500 text-white py-2 rounded-xl text-sm">Создать</button>
            <button onClick={() => setAdding(false)} className="flex-1 glass text-white/60 py-2 rounded-xl text-sm">Отмена</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {active.map(c => {
          const pct = Math.round(((c.progress || 0) / c.target) * 100)
          const days = differenceInDays(new Date(), new Date(c.startDate + 'T12:00:00')) + 1
          return (
            <div key={c.id} className="glass-md rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{c.emoji || '🎯'}</span>
                  <div>
                    <p className="text-white font-medium">{c.title}</p>
                    <p className="text-white/30 text-xs">День {days} · {c.progress || 0}/{c.target}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => increment(c.id)} className="px-3 py-1.5 bg-orange-500/30 text-orange-300 rounded-xl text-xs font-medium hover:bg-orange-500/50">+1</button>
                  <button onClick={() => remove(c.id)} className="text-white/20 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      {completed.length > 0 && (
        <div>
          <p className="text-white/40 text-xs uppercase mb-3 flex items-center gap-2"><Trophy size={14} /> Завершено</p>
          <div className="space-y-2">
            {completed.map(c => (
              <div key={c.id} className="glass rounded-2xl p-3 flex items-center gap-3 opacity-70">
                <Flame size={18} className="text-yellow-400" />
                <span className="text-white/70 text-sm">{c.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
