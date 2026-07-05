import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, Check, Filter, Pencil } from 'lucide-react'
import { format } from 'date-fns'
import { celebrate, pop } from '../lib/celebrate'
import PageHeader from '../components/PageHeader'

const CATS = [
  { value: 'all', label: 'Все' },
  { value: 'personal', label: '🙋 Личное' },
  { value: 'work', label: '💼 Работа' },
  { value: 'dance', label: '💃 Танцы' },
  { value: 'code', label: '💻 Код' },
  { value: 'health', label: '💪 Здоровье' },
  { value: 'dream', label: '⭐ Мечты' },
]

const PRIORITIES = [
  { value: 'high', label: 'Высокий', dot: 'bg-red-400' },
  { value: 'mid', label: 'Средний', dot: 'bg-yellow-400' },
  { value: 'low', label: 'Низкий', dot: 'bg-green-400' },
]

export default function Tasks() {
  const data = useStore()
  const [filter, setFilter] = useState('all')
  const [showDone, setShowDone] = useState(false)
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ text: '', category: 'personal', priority: 'mid', deadline: '', note: '' })

  const tasks = data.tasks || []
  const filtered = tasks.filter(t => {
    if (!showDone && t.done) return false
    if (filter !== 'all' && t.category !== filter) return false
    return true
  })

  const resetForm = () => {
    setForm({ text: '', category: 'personal', priority: 'mid', deadline: '', note: '' })
    setAdding(false)
    setEditingId(null)
  }

  const saveTask = () => {
    if (!form.text.trim()) return
    if (editingId) {
      update({ tasks: tasks.map(t => t.id === editingId ? { ...t, ...form } : t) })
    } else {
      const t = { id: Date.now(), ...form, done: false, createdAt: new Date().toISOString() }
      update({ tasks: [...tasks, t] })
    }
    resetForm()
  }

  const startEdit = (task) => {
    setForm({
      text: task.text || '',
      category: task.category || 'personal',
      priority: task.priority || 'mid',
      deadline: task.deadline || '',
      note: task.note || '',
    })
    setEditingId(task.id)
    setAdding(true)
  }

  const toggle = (id, el) => {
    const target = tasks.find(t => t.id === id)
    const willBeDone = target && !target.done
    update({ tasks: tasks.map(t => t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? new Date().toISOString() : null } : t) })
    if (willBeDone && el) { pop(el); celebrate(el) }
  }

  const remove = (id) => {
    update({ tasks: tasks.filter(t => t.id !== id) })
  }

  const stats = { total: tasks.length, done: tasks.filter(t => t.done).length }

  return (
    <div className="animate-fade-in">
      <PageHeader
        kicker={`${stats.done} из ${stats.total} выполнено`}
        title="Задачи" emoji="🔔" subtitle="ничего не забудется"
        action={(
          <button onClick={() => { resetForm(); setAdding(true) }} className="btn btn-primary">
            <Plus size={16} /> Задача
          </button>
        )}
      />

      {/* Progress */}
      {stats.total > 0 && (
        <div className="glass rounded-2xl p-4 mb-4">
          <div className="flex justify-between text-xs text-white/50 mb-2">
            <span>Прогресс</span>
            <span>{Math.round((stats.done / stats.total) * 100)}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all" style={{ width: `${(stats.done / stats.total) * 100}%` }} />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {CATS.map(c => (
          <button key={c.value} onClick={() => setFilter(c.value)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-sm transition-colors ${filter === c.value ? 'bg-purple-500 text-white' : 'glass text-white/50 hover:text-white/80'}`}>
            {c.label}
          </button>
        ))}
        <button onClick={() => setShowDone(v => !v)}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-sm transition-colors ml-auto ${showDone ? 'bg-green-500/30 text-green-300' : 'glass text-white/50'}`}>
          {showDone ? '✓ Показать' : '○ Скрыть выполненные'}
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <div className="glass rounded-2xl p-4 mb-4 space-y-3 animate-fade-in">
          <input value={form.text} onChange={e => setForm(f => ({...f, text: e.target.value}))}
            placeholder="Название задачи..." autoFocus
            className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/30 border border-white/20 text-sm"
          />
          <textarea value={form.note} onChange={e => setForm(f => ({...f, note: e.target.value}))}
            placeholder="Заметка (необязательно)..."
            rows={2}
            className="w-full bg-white/10 rounded-xl px-3 py-2 text-white/80 placeholder-white/30 border border-white/20 text-sm resize-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-white/40 text-xs mb-1">Категория</p>
              <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}
                className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
                {CATS.slice(1).map(c => <option key={c.value} value={c.value} className="bg-gray-900">{c.label}</option>)}
              </select>
            </div>
            <div>
              <p className="text-white/40 text-xs mb-1">Приоритет</p>
              <select value={form.priority} onChange={e => setForm(f => ({...f, priority: e.target.value}))}
                className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
                {PRIORITIES.map(p => <option key={p.value} value={p.value} className="bg-gray-900">{p.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <p className="text-white/40 text-xs mb-1">Дедлайн</p>
            <input type="date" value={form.deadline} onChange={e => setForm(f => ({...f, deadline: e.target.value}))}
              className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
          </div>
          <div className="flex gap-2">
            <button onClick={saveTask} className="flex-1 bg-purple-500 text-white py-2 rounded-xl text-sm font-medium hover:bg-purple-600 transition-colors">
              {editingId ? 'Сохранить' : 'Добавить'}
            </button>
            <button onClick={resetForm} className="flex-1 glass text-white/60 py-2 rounded-xl text-sm hover:text-white transition-colors">
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Task list */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-white/30 text-4xl mb-2">📋</p>
            <p className="text-white/40">Задач нет</p>
          </div>
        )}
        {filtered.map(task => {
          const pri = PRIORITIES.find(p => p.value === task.priority) || PRIORITIES[1]
          const cat = CATS.find(c => c.value === task.category)
          return (
            <div key={task.id} className={`glass rounded-2xl p-4 flex items-start gap-3 group hover:bg-white/8 transition-all ${task.done ? 'opacity-60' : ''}`}>
              <button onClick={(e) => toggle(task.id, e.currentTarget)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${task.done ? 'border-green-400 bg-green-400' : 'border-white/30 hover:border-purple-400'}`}>
                {task.done && <Check size={13} className="text-white" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${task.done ? 'line-through text-white/40' : 'text-white'}`}>{task.text}</p>
                {task.note && <p className="text-white/40 text-xs mt-0.5">{task.note}</p>}
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-xs text-white/30">{cat?.label}</span>
                  <div className={`w-2 h-2 rounded-full ${pri.dot}`} />
                  {task.deadline && (
                    <span className={`text-xs ${new Date(task.deadline) < new Date() && !task.done ? 'text-red-400' : 'text-white/30'}`}>
                      📅 {format(new Date(task.deadline), 'dd.MM.yyyy')}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => startEdit(task)} className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-purple-400 transition-all">
                  <Pencil size={15} />
                </button>
                <button onClick={() => remove(task.id)} className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
