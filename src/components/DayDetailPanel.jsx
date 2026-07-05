import { useState, useEffect } from 'react'
import { format, addDays, subDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import {
  X, Plus, Check, Trash2, Droplets, Flame, Zap, BookOpen, Moon, CheckSquare, ChevronLeft, ChevronRight, Heart
} from 'lucide-react'
import { useStore, update } from '../store/useStore'
import { getDaySnapshot, dayLabel, toDateKey } from '../lib/dayStats'

const MOODS = [
  { emoji: '😄', score: 5, label: 'Отлично' },
  { emoji: '😊', score: 4, label: 'Хорошо' },
  { emoji: '😐', score: 3, label: 'Нейтр.' },
  { emoji: '😔', score: 2, label: 'Плохо' },
  { emoji: '😢', score: 1, label: 'Ужасно' },
]

const HABIT_EMOJIS = ['🏃', '💧', '📚', '🧘', '💪', '🌱', '🎯', '✍️', '🍎', '😴']

function StatChip({ icon: Icon, label, value, color }) {
  return (
    <div className="day-stat-chip">
      <div className="day-stat-chip-icon" style={{ background: color }}>
        <Icon size={14} color="#fff" strokeWidth={2.2} />
      </div>
      <div>
        <p className="day-stat-chip-value">{value}</p>
        <p className="day-stat-chip-label">{label}</p>
      </div>
    </div>
  )
}

function Section({ title, children, action }) {
  return (
    <section className="day-section">
      <div className="day-section-head">
        <h3>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

export default function DayDetailPanel({ date, onClose, onChangeDay }) {
  const data = useStore()
  const dateKey = toDateKey(date)
  const snap = getDaySnapshot(data, dateKey)

  const [taskText, setTaskText] = useState('')
  const [journalText, setJournalText] = useState('')
  const [gratitudeText, setGratitudeText] = useState('')
  const [moodNote, setMoodNote] = useState(snap.mood?.note || '')
  const [newHabitName, setNewHabitName] = useState('')
  const [newHabitEmoji, setNewHabitEmoji] = useState('🎯')
  const [showHabitForm, setShowHabitForm] = useState(false)

  useEffect(() => {
    setMoodNote(snap.mood?.note || '')
  }, [dateKey, snap.mood?.note])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onChangeDay(subDays(date, 1))
      if (e.key === 'ArrowRight') onChangeDay(addDays(date, 1))
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, onChangeDay, date])

  const saveNote = (text) => {
    update({ monthlyNotes: { ...(data.monthlyNotes || {}), [dateKey]: text } })
  }

  const addTask = () => {
    if (!taskText.trim()) return
    update({
      weeklyTasks: {
        ...data.weeklyTasks,
        [dateKey]: [...snap.tasks, { id: Date.now(), text: taskText.trim(), done: false, priority: 'mid' }],
      },
    })
    setTaskText('')
  }

  const toggleTask = (id) => {
    const tasks = snap.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
    update({ weeklyTasks: { ...data.weeklyTasks, [dateKey]: tasks } })
  }

  const removeTask = (id) => {
    update({ weeklyTasks: { ...data.weeklyTasks, [dateKey]: snap.tasks.filter(t => t.id !== id) } })
  }

  const toggleHabit = (habitId) => {
    const logs = data.habitLogs || {}
    const dayLogs = logs[dateKey] || []
    const next = dayLogs.includes(habitId) ? dayLogs.filter(id => id !== habitId) : [...dayLogs, habitId]
    update({ habitLogs: { ...logs, [dateKey]: next } })
  }

  const addHabit = () => {
    if (!newHabitName.trim()) return
    const id = Date.now()
    const habit = { id, name: newHabitName.trim(), emoji: newHabitEmoji, color: 'bg-brand-blue', active: true, createdAt: new Date().toISOString() }
    const logs = data.habitLogs || {}
    update({
      habits: [...(data.habits || []), habit],
      habitLogs: { ...logs, [dateKey]: [...(logs[dateKey] || []), id] },
    })
    setNewHabitName('')
    setShowHabitForm(false)
  }

  const setMood = (m) => {
    const moods = data.moods || []
    const existing = moods.find(x => x.date === dateKey)
    const entry = {
      id: existing?.id || Date.now(),
      date: dateKey,
      score: m.score,
      mood: m.score,
      emoji: m.emoji,
      label: m.label,
      note: moodNote,
      tags: existing?.tags || [],
    }
    const updated = existing ? moods.map(x => x.id === existing.id ? entry : x) : [...moods, entry]
    update({ moods: updated })
  }

  const saveMoodNote = () => {
    if (!snap.mood) return
    update({ moods: (data.moods || []).map(x => x.date === dateKey ? { ...x, note: moodNote } : x) })
  }

  const setWater = (n) => {
    const goal = data.waterGoal || 8
    update({ waterLog: { ...(data.waterLog || {}), [dateKey]: Math.max(0, Math.min(goal, n)) } })
  }

  const addGratitude = () => {
    if (!gratitudeText.trim()) return
    update({
      gratitude: [...(data.gratitude || []), { id: Date.now(), text: gratitudeText.trim(), category: 'moments', date: dateKey }],
    })
    setGratitudeText('')
  }

  const addJournal = () => {
    if (!journalText.trim()) return
    update({
      journal: [...(data.journal || []), {
        id: Date.now(),
        text: journalText.trim(),
        mood: snap.mood?.emoji || '😊',
        tag: '📔 День',
        date: `${dateKey}T12:00:00.000Z`,
      }],
    })
    setJournalText('')
  }

  const tasksPct = snap.tasksTotal ? Math.round((snap.tasksDone / snap.tasksTotal) * 100) : 0
  const habitsPct = snap.habitsTotal ? Math.round((snap.habitsDone / snap.habitsTotal) * 100) : 0

  return (
    <div className="day-panel-overlay" onClick={onClose} role="presentation">
      <div className="day-panel" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`День ${format(date, 'd MMMM', { locale: ru })}`}>
        <div className="day-panel-header">
          <button type="button" className="day-nav-btn" onClick={() => onChangeDay(subDays(date, 1))} aria-label="Предыдущий день">
            <ChevronLeft size={18} />
          </button>
          <div className="text-center flex-1 min-w-0 px-2">
            <p className="day-panel-kicker">{dayLabel(date)}</p>
            <h2 className="day-panel-title">{format(date, 'd MMMM yyyy', { locale: ru })}</h2>
          </div>
          <button type="button" className="day-nav-btn" onClick={() => onChangeDay(addDays(date, 1))} aria-label="Следующий день">
            <ChevronRight size={18} />
          </button>
          <button type="button" onClick={onClose} className="day-panel-close" aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>

        <div className="day-panel-stats">
          <StatChip icon={CheckSquare} label="Задачи" value={`${snap.tasksDone}/${snap.tasksTotal}`} color="#3285FF" />
          <StatChip icon={Flame} label="Привычки" value={`${snap.habitsDone}/${snap.habitsTotal}`} color="#FD5700" />
          <StatChip icon={Droplets} label="Вода" value={`${snap.water}/${snap.waterGoal}`} color="#5B9FFF" />
          <StatChip icon={Zap} label="Фокус" value={`${snap.focusMinutes}м`} color="#2568cc" />
        </div>

        <div className="day-panel-body">
          <Section title="Заметка дня">
            <textarea value={snap.note} onChange={e => saveNote(e.target.value)} placeholder="Мысли, планы, итоги..." rows={3} className="day-note" />
          </Section>

          <Section title={`Задачи · ${tasksPct}%`}>
            {snap.tasks.length === 0 && <p className="text-muted text-sm mb-2">Задач пока нет — добавь ниже</p>}
            <ul className="day-task-list">
              {snap.tasks.map(task => (
                <li key={task.id} className="day-task-item">
                  <button type="button" onClick={() => toggleTask(task.id)} className={`day-task-check ${task.done ? 'done' : ''}`}>
                    {task.done && <Check size={12} color="#fff" />}
                  </button>
                  <span className={task.done ? 'line-through text-muted' : ''}>{task.text}</span>
                  <button type="button" onClick={() => removeTask(task.id)} className="day-task-remove"><Trash2 size={14} /></button>
                </li>
              ))}
            </ul>
            <div className="day-add-row">
              <input value={taskText} onChange={e => setTaskText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask()} placeholder="Новая задача..." />
              <button type="button" onClick={addTask} className="btn btn-primary px-3"><Plus size={16} /></button>
            </div>
          </Section>

          <Section
            title={`Привычки · ${habitsPct}%`}
            action={
              <button type="button" className="btn btn-ghost text-xs py-1 px-2" onClick={() => setShowHabitForm(v => !v)}>
                + Новая
              </button>
            }
          >
            {showHabitForm && (
              <div className="day-habit-form mb-3">
                <input value={newHabitName} onChange={e => setNewHabitName(e.target.value)} placeholder="Название привычки..." />
                <div className="flex flex-wrap gap-1 my-2">
                  {HABIT_EMOJIS.map(e => (
                    <button key={e} type="button" onClick={() => setNewHabitEmoji(e)} className={`day-emoji-pick ${newHabitEmoji === e ? 'active' : ''}`}>{e}</button>
                  ))}
                </div>
                <button type="button" onClick={addHabit} className="btn btn-primary w-full">Создать и отметить в этот день</button>
              </div>
            )}

            {snap.habits.length === 0 && !showHabitForm ? (
              <p className="text-muted text-sm">Привычек нет. Нажми «+ Новая» чтобы создать.</p>
            ) : (
              <div className="day-habit-grid">
                {snap.habits.map(h => {
                  const done = snap.habitIds.includes(h.id)
                  return (
                    <button key={h.id} type="button" onClick={() => toggleHabit(h.id)} className={`day-habit-chip ${done ? 'day-habit-chip-done' : ''}`}>
                      <span>{h.emoji || '🎯'}</span>
                      <span className="flex-1 text-left">{h.name}</span>
                      {done ? <Check size={14} /> : <span className="text-muted text-xs">отметить</span>}
                    </button>
                  )
                })}
              </div>
            )}
          </Section>

          <Section title="Настроение">
            <div className="day-mood-row">
              {MOODS.map(m => (
                <button key={m.score} type="button" onClick={() => setMood(m)} className={`day-mood-btn ${snap.mood?.score === m.score ? 'day-mood-btn-active' : ''}`} title={m.label}>
                  {m.emoji}
                </button>
              ))}
            </div>
            <textarea value={moodNote} onChange={e => setMoodNote(e.target.value)} onBlur={saveMoodNote} placeholder="Комментарий к настроению..." rows={2} className="day-note mt-3" />
          </Section>

          <Section title="Вода">
            <div className="day-water-row">
              <button type="button" onClick={() => setWater(snap.water - 1)} className="btn btn-secondary px-3">−</button>
              <div className="day-water-display">
                {Array.from({ length: snap.waterGoal }, (_, i) => (
                  <div key={i} className={`day-water-glass ${i < snap.water ? 'filled' : ''}`} />
                ))}
              </div>
              <button type="button" onClick={() => setWater(snap.water + 1)} className="btn btn-primary px-3">+</button>
            </div>
          </Section>

          <Section title="Благодарность">
            {snap.gratitude.length > 0 && (
              <ul className="day-mini-list mb-2">
                {snap.gratitude.map(g => <li key={g.id}>{g.text}</li>)}
              </ul>
            )}
            <div className="day-add-row">
              <input value={gratitudeText} onChange={e => setGratitudeText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addGratitude()} placeholder="За что благодарна..." />
              <button type="button" onClick={addGratitude} className="btn btn-secondary px-3"><Heart size={16} /></button>
            </div>
          </Section>

          {(snap.focusSessions.length > 0 || snap.journal.length > 0 || snap.sleep) && (
            <Section title="Статистика дня">
              <div className="day-history">
                {snap.focusSessions.length > 0 && (
                  <div className="day-history-block">
                    <p className="day-history-label"><Zap size={14} /> Фокус · {snap.focusMinutes} мин</p>
                    <ul>{snap.focusSessions.map(s => <li key={s.id}>{s.task || s.mode || 'Сессия'} — {s.duration} мин</li>)}</ul>
                  </div>
                )}
                {snap.journal.length > 0 && (
                  <div className="day-history-block">
                    <p className="day-history-label"><BookOpen size={14} /> Дневник</p>
                    <ul>{snap.journal.map(j => <li key={j.id}>{j.mood} {j.text}</li>)}</ul>
                  </div>
                )}
                {snap.sleep && (
                  <div className="day-history-block">
                    <p className="day-history-label"><Moon size={14} /> Сон</p>
                    <p>{snap.sleep.hours} ч · качество {snap.sleep.quality}/5</p>
                  </div>
                )}
              </div>
            </Section>
          )}

          <Section title="Запись в дневник">
            <textarea value={journalText} onChange={e => setJournalText(e.target.value)} placeholder="Короткая запись..." rows={2} className="day-note mb-3" />
            <button type="button" onClick={addJournal} disabled={!journalText.trim()} className="btn btn-secondary">
              <BookOpen size={16} /> Сохранить
            </button>
          </Section>
        </div>
      </div>
    </div>
  )
}
