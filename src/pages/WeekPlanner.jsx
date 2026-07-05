import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { format, startOfWeek, addDays, addWeeks, isToday } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, Trash2, Check, Pencil } from 'lucide-react'
import { useStore, update } from '../store/useStore'
import { useDayDetail } from '../context/DayDetailContext'
import Card from '../components/ui/Card'
import TaskAIHint from '../components/TaskAIHint'

const PRIORITIES = [
  { value: 'high', dot: '🔴', cls: 'priority-high' },
  { value: 'mid', dot: '🟡', cls: 'priority-mid' },
  { value: 'low', dot: '🟢', cls: 'priority-low' },
]

function TaskItem({ task, dayKey }) {
  const data = useStore()
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(task.text)
  const [editPri, setEditPri] = useState(task.priority || 'mid')

  const toggle = () => {
    const tasks = (data.weeklyTasks[dayKey] || []).map(t =>
      t.id === task.id ? { ...t, done: !t.done } : t
    )
    update({ weeklyTasks: { ...data.weeklyTasks, [dayKey]: tasks } })
  }
  const removeTask = () => {
    const tasks = (data.weeklyTasks[dayKey] || []).filter(t => t.id !== task.id)
    update({ weeklyTasks: { ...data.weeklyTasks, [dayKey]: tasks } })
  }
  const save = () => {
    if (!editText.trim()) return
    const tasks = (data.weeklyTasks[dayKey] || []).map(t =>
      t.id === task.id ? { ...t, text: editText.trim(), priority: editPri } : t
    )
    update({ weeklyTasks: { ...data.weeklyTasks, [dayKey]: tasks } })
    setEditing(false)
  }
  const pri = PRIORITIES.find(p => p.value === task.priority) || PRIORITIES[1]

  if (editing) {
    return (
      <div className={`week-task week-task-edit ${pri.cls}`}>
        <input autoFocus value={editText} onChange={e => setEditText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
          className="week-task-input" />
        <div className="flex gap-1">
          {PRIORITIES.map(p => (
            <button key={p.value} type="button" onClick={() => setEditPri(p.value)}
              className={`week-pri-btn ${editPri === p.value ? 'active' : ''}`}>{p.dot}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={save} className="btn btn-primary flex-1 text-xs py-2">Сохранить</button>
          <button type="button" onClick={() => setEditing(false)} className="btn btn-secondary flex-1 text-xs py-2">Отмена</button>
        </div>
      </div>
    )
  }

  return (
    <div className={`week-task ${pri.cls} group`}>
      <button type="button" onClick={toggle} className={`week-task-check ${task.done ? 'done' : ''}`}>
        {task.done && <Check size={11} color="#fff" />}
      </button>
      <div className="flex-1 min-w-0">
        <span className={`week-task-text ${task.done ? 'done' : ''}`}>{task.text}</span>
        {(task.strategic || task.type) && !task.done && <TaskAIHint task={task} />}
      </div>
      <div className="week-task-actions">
        <TaskAIHint task={task} compact />
        <button type="button" onClick={() => { setEditText(task.text); setEditPri(task.priority || 'mid'); setEditing(true) }} className="week-task-icon-btn">
          <Pencil size={13} />
        </button>
        <button type="button" onClick={removeTask} className="week-task-icon-btn danger">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}

function DayColumn({ day, onOpenDay }) {
  const data = useStore()
  const [text, setText] = useState('')
  const [priority, setPriority] = useState('mid')
  const [adding, setAdding] = useState(false)
  const key = format(day, 'yyyy-MM-dd')
  const tasks = data.weeklyTasks[key] || []
  const done = tasks.filter(t => t.done).length
  const habits = ((data.habitLogs || {})[key] || []).length
  const todayDay = isToday(day)

  const addTask = () => {
    if (!text.trim()) return
    update({
      weeklyTasks: {
        ...data.weeklyTasks,
        [key]: [...tasks, { id: Date.now(), text: text.trim(), done: false, priority, createdAt: new Date().toISOString() }],
      },
    })
    setText('')
    setAdding(false)
  }

  return (
    <div className={`week-day-col ${todayDay ? 'week-day-col-today' : ''}`}>
      <button type="button" onClick={() => onOpenDay(day)} className="week-day-head">
        <span className="week-day-name">{format(day, 'EE', { locale: ru })}</span>
        <span className={`week-day-num font-display ${todayDay ? 'today' : ''}`}>{format(day, 'd')}</span>
        <span className="week-day-meta">
          {tasks.length > 0 ? `${done}/${tasks.length} задач` : 'нет задач'}
          {habits > 0 && ` · 🔥${habits}`}
        </span>
        <span className="week-day-open">Открыть день →</span>
        {tasks.length > 0 && (
          <div className="week-day-progress">
            <div className="progress-bar h-full" style={{ width: `${(done / tasks.length) * 100}%` }} />
          </div>
        )}
      </button>

      <div className="week-day-tasks">
        {tasks.map(task => <TaskItem key={task.id} task={task} dayKey={key} />)}
      </div>

      {adding ? (
        <div className="week-add-form">
          <input autoFocus value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') addTask(); if (e.key === 'Escape') setAdding(false) }}
            placeholder="Новая задача..." className="week-task-input" />
          <div className="flex gap-1">
            {PRIORITIES.map(p => (
              <button key={p.value} type="button" onClick={() => setPriority(p.value)}
                className={`week-pri-btn ${priority === p.value ? 'active' : ''}`}>{p.dot}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={addTask} className="btn btn-primary flex-1 text-xs py-2">Добавить</button>
            <button type="button" onClick={() => setAdding(false)} className="btn btn-secondary flex-1 text-xs py-2">Отмена</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="week-add-btn">
          <Plus size={14} /> Задача
        </button>
      )}
    </div>
  )
}

function WeekNote({ weekKey }) {
  const data = useStore()
  const val = (data.monthlyNotes || {})[weekKey] || ''
  return (
    <Card className="mb-5">
      <p className="text-muted text-xs font-medium mb-2">📝 Фокус недели</p>
      <textarea
        value={val}
        onChange={e => update({ monthlyNotes: { ...data.monthlyNotes, [weekKey]: e.target.value } })}
        placeholder="Цели, намерения, главный фокус..."
        rows={2}
        className="w-full bg-transparent text-ink text-sm placeholder:text-muted resize-none border-none shadow-none min-h-0 p-0"
      />
    </Card>
  )
}

export default function WeekPlanner() {
  const [weekOffset, setWeekOffset] = useState(0)
  const { openDay } = useDayDetail()
  const baseDate = weekOffset === 0 ? new Date() : addWeeks(new Date(), weekOffset)
  const weekStart = startOfWeek(baseDate, { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const weekLabel = `${format(days[0], 'd MMM', { locale: ru })} – ${format(days[6], 'd MMM yyyy', { locale: ru })}`

  return (
    <div className="animate-fade-in">
      <PageHeader
        kicker={weekLabel}
        title="Неделя"
        emoji="🗓️"
        subtitle="Нажми на день — откроется полная карточка с привычками и статистикой"
        action={(
          <div className="flex gap-2">
            <button type="button" onClick={() => setWeekOffset(w => w - 1)} className="btn btn-secondary p-2.5">
              <ChevronLeft size={18} />
            </button>
            {weekOffset !== 0 && (
              <button type="button" onClick={() => setWeekOffset(0)} className="btn btn-ghost text-sm">Сегодня</button>
            )}
            <button type="button" onClick={() => setWeekOffset(w => w + 1)} className="btn btn-secondary p-2.5">
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      />

      <WeekNote weekKey={format(weekStart, 'yyyy-ww')} />

      <div className="week-grid">
        {days.map(day => (
          <DayColumn key={format(day, 'yyyy-MM-dd')} day={day} onOpenDay={openDay} />
        ))}
      </div>
    </div>
  )
}
