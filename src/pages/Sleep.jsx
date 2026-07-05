import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format, subDays, differenceInMinutes, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Moon, Sun, Plus, Trash2, TrendingUp, Pencil } from 'lucide-react'

const QUALITY = [
  { val: 5, emoji: '😴', label: 'Отлично' },
  { val: 4, emoji: '😊', label: 'Хорошо' },
  { val: 3, emoji: '😐', label: 'Норм' },
  { val: 2, emoji: '😔', label: 'Плохо' },
  { val: 1, emoji: '😩', label: 'Ужасно' },
]

function getSleepEmoji(hours) {
  if (hours >= 8) return '🌟'
  if (hours >= 7) return '✅'
  if (hours >= 6) return '⚠️'
  return '❗'
}

export default function Sleep() {
  const data = useStore()
  const [bedtime, setBedtime] = useState('23:00')
  const [wakeup, setWakeup] = useState('07:00')
  const [quality, setQuality] = useState(4)
  const [notes, setNotes] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))

  const sleepLog = data.sleepLog || []

  const add = () => {
    const [bH, bM] = bedtime.split(':').map(Number)
    const [wH, wM] = wakeup.split(':').map(Number)
    let minutes = (wH * 60 + wM) - (bH * 60 + bM)
    if (minutes < 0) minutes += 24 * 60
    const hours = minutes / 60

    const entry = {
      id: Date.now(),
      date,
      bedtime,
      wakeup,
      hours: Math.round(hours * 10) / 10,
      quality,
      notes: notes.trim(),
    }
    update({ sleepLog: [...sleepLog.filter(e => e.date !== date), entry] })
    setNotes('')
  }

  const remove = (id) => update({ sleepLog: sleepLog.filter(e => e.id !== id) })

  const startEdit = (entry) => {
    setDate(entry.date)
    setBedtime(entry.bedtime)
    setWakeup(entry.wakeup)
    setQuality(entry.quality)
    setNotes(entry.notes || '')
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sorted = sleepLog.slice().sort((a, b) => b.date.localeCompare(a.date))
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd')
    return sleepLog.find(e => e.date === d) || { date: d, hours: 0 }
  })
  const avgHours = sleepLog.length ? (sleepLog.reduce((sum, e) => sum + (e.hours || 0), 0) / sleepLog.length).toFixed(1) : 0
  const maxHours = Math.max(8, ...last7.map(e => e.hours || 0))

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Сон" emoji="🌙" subtitle="высыпайся" />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="glass rounded-2xl p-4 text-center">
          <Moon size={18} className="text-indigo-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{avgHours}ч</p>
          <p className="text-white/40 text-xs">Среднее</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <TrendingUp size={18} className="text-green-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{sleepLog.length}</p>
          <p className="text-white/40 text-xs">Записей</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Sun size={18} className="text-yellow-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{sleepLog.filter(e => e.quality >= 4).length}</p>
          <p className="text-white/40 text-xs">Хороших ночей</p>
        </div>
      </div>

      {/* Chart */}
      {sleepLog.length > 0 && (
        <div className="glass rounded-2xl p-4 mb-5">
          <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Последние 7 ночей</p>
          <div className="flex items-end gap-2 h-20">
            {last7.map(entry => {
              const h = entry.hours || 0
              const pct = maxHours > 0 ? (h / maxHours) * 100 : 0
              const color = h >= 8 ? 'bg-green-400' : h >= 7 ? 'bg-blue-400' : h >= 6 ? 'bg-yellow-400' : 'bg-red-400'
              return (
                <div key={entry.date} className="flex-1 flex flex-col items-center gap-1">
                  <p className="text-white/30 text-xs">{h > 0 ? `${h}ч` : ''}</p>
                  <div className={`w-full rounded-t-lg transition-all duration-700 ${h > 0 ? color + '/70' : 'bg-white/5'}`}
                    style={{ height: `${Math.max(4, pct)}%` }} />
                  <p className="text-white/30 text-xs">{format(new Date(entry.date + 'T00:00'), 'EE', { locale: ru })}</p>
                </div>
              )
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 flex-wrap">
            {[{ color: 'bg-green-400', label: '8+ ч — отлично' }, { color: 'bg-blue-400', label: '7+ ч — хорошо' }, { color: 'bg-yellow-400', label: '6+ ч — норм' }, { color: 'bg-red-400', label: '< 6 ч — мало' }].map(i => (
              <div key={i.label} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${i.color}`} />
                <span className="text-white/30 text-xs">{i.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add entry */}
      <div className="glass rounded-2xl p-5 mb-5 neon-border">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-4">Добавить запись</p>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <label className="text-white/40 text-xs mb-1 block">Дата</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          </div>
          <div>
            <label className="text-white/40 text-xs mb-1 flex items-center gap-1"><Moon size={11} /> Отбой</label>
            <input type="time" value={bedtime} onChange={e => setBedtime(e.target.value)}
              className="w-full bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          </div>
          <div>
            <label className="text-white/40 text-xs mb-1 flex items-center gap-1"><Sun size={11} /> Подъём</label>
            <input type="time" value={wakeup} onChange={e => setWakeup(e.target.value)}
              className="w-full bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          </div>
        </div>

        <p className="text-white/40 text-xs mb-2">Качество сна</p>
        <div className="flex gap-2 mb-4">
          {QUALITY.map(q => (
            <button key={q.val} onClick={() => setQuality(q.val)}
              className={`flex-1 py-2 rounded-xl text-center transition-all ${quality === q.val ? 'bg-indigo-500/40 ring-1 ring-indigo-400' : 'bg-white/6 hover:bg-white/12'}`}>
              <div className="text-xl">{q.emoji}</div>
              <div className="text-white/40 text-xs mt-0.5">{q.label}</div>
            </button>
          ))}
        </div>

        <input value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="Заметки о сне (необязательно)..."
          className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-4" />

        <button onClick={add}
          className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all hover:scale-[1.02]">
          Сохранить
        </button>
      </div>

      {/* Log */}
      <div className="space-y-3">
        {sorted.slice(0, 20).map((entry, idx) => {
          const q = QUALITY.find(q => q.val === entry.quality) || QUALITY[2]
          return (
            <div key={entry.id} className="glass rounded-2xl p-4 animate-fade-up flex items-center gap-4"
              style={{ animationDelay: `${idx * 0.04}s` }}>
              <div className="text-2xl">{getSleepEmoji(entry.hours)}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-white font-semibold text-sm">{format(new Date(entry.date + 'T00:00'), 'd MMMM', { locale: ru })}</p>
                  <span className="text-white/30 text-xs">{entry.bedtime} → {entry.wakeup}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-indigo-300 font-bold">{entry.hours}ч</span>
                  <span className="text-white/40 text-xs">{q.emoji} {q.label}</span>
                  {entry.notes && <span className="text-white/30 text-xs italic">"{entry.notes}"</span>}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => startEdit(entry)} className="text-white/15 hover:text-purple-400 transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => remove(entry.id)} className="text-white/15 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
