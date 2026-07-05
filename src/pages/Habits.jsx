import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { format, subDays, eachDayOfInterval } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Plus, Trash2, Flame, Pencil } from 'lucide-react'
import { celebrate, pop } from '../lib/celebrate'
import PageHeader from '../components/PageHeader'
import MonthCalendar from '../components/MonthCalendar'
import { useDayDetail } from '../context/DayDetailContext'

const EMOJIS = ['🏃', '💧', '📚', '🧘', '💪', '🌱', '🎯', '✍️', '🍎', '😴', '💃', '💻', '🎨', '🎵', '🧹']
const COLORS = ['bg-purple-500', 'bg-pink-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500', 'bg-indigo-500', 'bg-orange-500']

function HabitCard({ habit, onEdit }) {
  const data = useStore()
  const { openDay } = useDayDetail()
  const today = format(new Date(), 'yyyy-MM-dd')
  const logs = data.habitLogs || {}
  const todayLogs = logs[today] || []
  const doneToday = todayLogs.includes(habit.id)

  // Streak calculation
  let streak = 0
  let d = new Date()
  while (true) {
    const key = format(d, 'yyyy-MM-dd')
    if ((logs[key] || []).includes(habit.id)) {
      streak++
      d = subDays(d, 1)
    } else break
  }

  // Last 14 days
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const day = subDays(new Date(), 13 - i)
    const key = format(day, 'yyyy-MM-dd')
    return { key, done: (logs[key] || []).includes(habit.id), day }
  })

  const toggle = (el) => {
    const newLogs = doneToday
      ? (logs[today] || []).filter(id => id !== habit.id)
      : [...(logs[today] || []), habit.id]
    update({ habitLogs: { ...logs, [today]: newLogs } })
    if (!doneToday && el) { pop(el); celebrate(el, { count: 30 }) }
  }

  const remove = () => {
    update({ habits: (data.habits || []).filter(h => h.id !== habit.id) })
  }

  return (
    <div className={`glass rounded-2xl p-4 ${doneToday ? 'ring-1 ring-green-400/40' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${habit.color || 'bg-purple-500'} bg-opacity-30 flex items-center justify-center text-xl`}>
            {habit.emoji || '🎯'}
          </div>
          <div>
            <p className="text-white font-medium text-sm">{habit.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <Flame size={12} className={streak > 0 ? 'text-orange-400' : 'text-white/20'} />
              <span className="text-xs text-white/40">{streak} дней подряд</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onEdit(habit)} className="text-white/20 hover:text-purple-400 transition-colors">
            <Pencil size={14} />
          </button>
          <button onClick={remove} className="text-white/20 hover:text-red-400 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* 14-day tracker */}
      <div className="flex gap-1 mb-3">
        {last14.map(({ key, done, day }) => (
          <button
            key={key}
            type="button"
            title={format(day, 'dd MMM', { locale: ru })}
            onClick={() => openDay(day)}
            className={`flex-1 h-6 rounded-md transition-colors cursor-pointer hover:ring-2 hover:ring-brand-blue/40 ${done ? 'bg-green-400/80' : 'bg-white/10'}`}
          />
        ))}
      </div>

      <button onClick={(e) => toggle(e.currentTarget)}
        className={`w-full py-2 rounded-xl text-sm font-medium transition-all ${
          doneToday
            ? 'bg-green-500/20 text-green-400 border border-green-400/30'
            : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
        }`}>
        {doneToday ? '✅ Выполнено сегодня!' : '○ Отметить сегодня'}
      </button>
    </div>
  )
}

function HabitModal({ onClose, editHabit }) {
  const [name, setName] = useState(editHabit?.name || '')
  const [emoji, setEmoji] = useState(editHabit?.emoji || '🎯')
  const [color, setColor] = useState(editHabit?.color || 'bg-purple-500')
  const data = useStore()

  const save = () => {
    if (!name.trim()) return
    if (editHabit) {
      update({ habits: (data.habits || []).map(h => h.id === editHabit.id ? { ...h, name: name.trim(), emoji, color } : h) })
    } else {
      const habit = { id: Date.now(), name: name.trim(), emoji, color, active: true, createdAt: new Date().toISOString() }
      update({ habits: [...(data.habits || []), habit] })
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="glass rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
        <h3 className="text-white font-bold text-lg mb-4">{editHabit ? 'Редактировать привычку' : 'Новая привычка'}</h3>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Название привычки..."
          autoFocus
          className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/30 border border-white/20 text-sm mb-4" />

        <p className="text-white/40 text-xs mb-2">Эмодзи</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {EMOJIS.map(e => (
            <button key={e} onClick={() => setEmoji(e)}
              className={`w-9 h-9 rounded-xl text-lg ${emoji === e ? 'bg-white/20 ring-2 ring-purple-400' : 'bg-white/5 hover:bg-white/10'}`}>
              {e}
            </button>
          ))}
        </div>

        <p className="text-white/40 text-xs mb-2">Цвет</p>
        <div className="flex gap-2 mb-5">
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)}
              className={`w-7 h-7 rounded-full ${c} ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent' : ''}`} />
          ))}
        </div>

        <div className="flex gap-2">
          <button onClick={save} className="flex-1 bg-purple-500 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-purple-600 transition-colors">
            {editHabit ? 'Сохранить' : 'Добавить'}
          </button>
          <button onClick={onClose} className="flex-1 glass text-white/60 py-2.5 rounded-xl text-sm">Отмена</button>
        </div>
      </div>
    </div>
  )
}

export default function Habits() {
  const data = useStore()
  const { openDay } = useDayDetail()
  const [showAdd, setShowAdd] = useState(false)
  const [editHabit, setEditHabit] = useState(null)
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const habits = data.habits || []
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayLogs = (data.habitLogs || {})[today] || []
  const doneCount = habits.filter(h => todayLogs.includes(h.id)).length

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        kicker={`${doneCount} из ${habits.length} сегодня`}
        title="Привычки" emoji="🌱" subtitle="маленькие шаги каждый день"
        action={(
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <Plus size={16} /> Привычка
          </button>
        )}
      />

      {habits.length > 0 && (
        <div className="glass rounded-2xl p-4 mb-6">
          <div className="flex justify-between text-xs text-white/50 mb-2">
            <span>Сегодня</span>
            <span>{doneCount}/{habits.length}</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full transition-all"
              style={{ width: habits.length ? `${(doneCount / habits.length) * 100}%` : '0%' }} />
          </div>
        </div>
      )}

      <div className="card p-4 mb-6">
        <MonthCalendar
          currentDate={calendarMonth}
          data={data}
          onDayClick={openDay}
          hint="Нажми на день в календаре — отметь привычки, посмотри статистику и добавь новые"
        />
      </div>

      {habits.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-5xl mb-3">🔥</p>
          <p className="text-white/60 font-medium mb-1">Нет привычек</p>
          <p className="text-white/30 text-sm">Добавь первую привычку и начни трекинг!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {habits.map(habit => <HabitCard key={habit.id} habit={habit} onEdit={setEditHabit} />)}
        </div>
      )}

      {showAdd && <HabitModal onClose={() => setShowAdd(false)} />}
      {editHabit && <HabitModal editHabit={editHabit} onClose={() => setEditHabit(null)} />}
    </div>
  )
}
