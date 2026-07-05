import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Plus, Trash2, Dumbbell, Flame, Timer, TrendingUp, Pencil } from 'lucide-react'

const WORKOUT_TYPES = [
  { emoji: '🏋️', label: 'Силовая' },
  { emoji: '🏃', label: 'Кардио' },
  { emoji: '🧘', label: 'Йога' },
  { emoji: '💃', label: 'Танцы' },
  { emoji: '🚴', label: 'Велосипед' },
  { emoji: '🏊', label: 'Плавание' },
  { emoji: '🤸', label: 'Растяжка' },
  { emoji: '⚽', label: 'Спорт' },
  { emoji: '🥊', label: 'Бокс' },
  { emoji: '🧗', label: 'Скалолазание' },
]

const INTENSITY = [
  { val: 1, label: 'Лёгкая', color: 'text-green-400 bg-green-500/20' },
  { val: 2, label: 'Средняя', color: 'text-yellow-400 bg-yellow-500/20' },
  { val: 3, label: 'Высокая', color: 'text-orange-400 bg-orange-500/20' },
  { val: 4, label: 'Макс', color: 'text-red-400 bg-red-500/20' },
]

export default function Workouts() {
  const data = useStore()
  const [type, setType] = useState(WORKOUT_TYPES[0])
  const [duration, setDuration] = useState(30)
  const [intensity, setIntensity] = useState(2)
  const [notes, setNotes] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [calories, setCalories] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const workouts = data.workouts || []

  const resetForm = () => {
    setNotes('')
    setCalories('')
    setDuration(30)
    setIntensity(2)
    setType(WORKOUT_TYPES[0])
    setDate(format(new Date(), 'yyyy-MM-dd'))
    setShowForm(false)
    setEditingId(null)
  }

  const add = () => {
    if (editingId) {
      update({ workouts: workouts.map(w => w.id === editingId ? {
        ...w,
        type: type.label,
        emoji: type.emoji,
        duration: Number(duration),
        intensity,
        notes: notes.trim(),
        date,
        calories: calories ? Number(calories) : null,
      } : w) })
    } else {
      const w = {
        id: Date.now(),
        type: type.label,
        emoji: type.emoji,
        duration: Number(duration),
        intensity,
        notes: notes.trim(),
        date,
        calories: calories ? Number(calories) : null,
      }
      update({ workouts: [...workouts, w], xp: (data.xp || 0) + 15 })
    }
    resetForm()
  }

  const startEdit = (w) => {
    setType(WORKOUT_TYPES.find(t => t.label === w.type) || WORKOUT_TYPES[0])
    setDuration(w.duration)
    setIntensity(w.intensity)
    setNotes(w.notes || '')
    setDate(w.date)
    setCalories(w.calories ? String(w.calories) : '')
    setEditingId(w.id)
    setShowForm(true)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = (id) => update({ workouts: workouts.filter(w => w.id !== id) })

  const sorted = workouts.slice().sort((a, b) => b.date.localeCompare(a.date))
  const totalSessions = workouts.length
  const totalMinutes = workouts.reduce((s, w) => s + (w.duration || 0), 0)
  const totalCalories = workouts.reduce((s, w) => s + (w.calories || 0), 0)
  const thisWeek = workouts.filter(w => {
    const d = new Date(w.date + 'T00:00')
    const now = new Date()
    const diff = (now - d) / (1000 * 60 * 60 * 24)
    return diff < 7
  }).length

  // Type breakdown
  const typeCounts = {}
  workouts.forEach(w => { typeCounts[w.type] = (typeCounts[w.type] || 0) + 1 })
  const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        title="Тренировки" emoji="💪" subtitle="двигайся каждый день"
        action={(
          <button onClick={() => { if (showForm) { resetForm() } else { resetForm(); setShowForm(true) } }}
            className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105">
            <Plus size={16} /> Тренировка
          </button>
        )}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="glass rounded-2xl p-4 text-center">
          <Dumbbell size={18} className="text-orange-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{totalSessions}</p>
          <p className="text-white/40 text-xs">Всего</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Timer size={18} className="text-blue-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{Math.round(totalMinutes / 60)}ч</p>
          <p className="text-white/40 text-xs">Время</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Flame size={18} className="text-red-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{totalCalories}</p>
          <p className="text-white/40 text-xs">Ккал</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <TrendingUp size={18} className="text-green-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{thisWeek}</p>
          <p className="text-white/40 text-xs">За неделю</p>
        </div>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="glass rounded-2xl p-5 mb-5 animate-scale-in neon-border">
          <p className="text-white/50 text-xs uppercase tracking-wider mb-4">{editingId ? 'Редактировать тренировку' : 'Новая тренировка'}</p>

          <p className="text-white/40 text-xs mb-2">Тип</p>
          <div className="flex gap-2 flex-wrap mb-4">
            {WORKOUT_TYPES.map(t => (
              <button key={t.label} onClick={() => setType(t)}
                className={`px-3 py-1.5 rounded-xl text-sm transition-all ${type.label === t.label ? 'bg-orange-500/40 ring-1 ring-orange-400 text-white' : 'glass text-white/45 hover:text-white/70'}`}>
                {t.emoji} {t.label}
              </button>
            ))}
          </div>

          <p className="text-white/40 text-xs mb-2">Интенсивность</p>
          <div className="flex gap-2 mb-4">
            {INTENSITY.map(i => (
              <button key={i.val} onClick={() => setIntensity(i.val)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${intensity === i.val ? i.color + ' ring-1 ring-white/20' : 'glass text-white/40 hover:text-white/70'}`}>
                {i.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <label className="text-white/40 text-xs mb-1 block">Дата</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="w-full bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
            </div>
            <div>
              <label className="text-white/40 text-xs mb-1 block">Длит. (мин)</label>
              <input type="number" value={duration} onChange={e => setDuration(e.target.value)}
                className="w-full bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
            </div>
            <div>
              <label className="text-white/40 text-xs mb-1 block">Ккал</label>
              <input type="number" value={calories} onChange={e => setCalories(e.target.value)}
                placeholder="—"
                className="w-full bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-white/25 text-sm" />
            </div>
          </div>

          <input value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Заметки..."
            className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-4" />

          <div className="flex gap-2">
            <button onClick={add}
              className="flex-1 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all hover:scale-[1.02]">
              Сохранить
            </button>
            <button onClick={resetForm} className="px-4 py-2.5 glass text-white/50 rounded-xl text-sm">
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Log */}
      {sorted.length === 0 && !showForm ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-4xl mb-3">🏋️</p>
          <p className="text-white/50 font-medium">Нет тренировок</p>
          <p className="text-white/25 text-sm mt-1">Начни записывать свои активности!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((w, idx) => {
            const int = INTENSITY.find(i => i.val === w.intensity) || INTENSITY[1]
            return (
              <div key={w.id} className="glass rounded-2xl p-4 animate-fade-up flex items-center gap-4"
                style={{ animationDelay: `${idx * 0.04}s` }}>
                <div className="text-2xl">{w.emoji}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-white font-semibold text-sm">{w.type}</p>
                    <span className={`badge text-xs ${int.color}`}>{int.label}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    <span>⏱ {w.duration} мин</span>
                    {w.calories && <span>🔥 {w.calories} ккал</span>}
                    <span>{format(new Date(w.date + 'T00:00'), 'd MMM', { locale: ru })}</span>
                  </div>
                  {w.notes && <p className="text-white/35 text-xs mt-1 italic">"{w.notes}"</p>}
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => startEdit(w)} className="text-white/15 hover:text-purple-400 transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => remove(w.id)} className="text-white/15 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
