import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, Star, CheckCircle2, Pencil, ArrowDown, Link2 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { format } from 'date-fns'

const CATEGORIES =['💼 Карьера', '💕 Отношения', '🌍 Путешествия', '💰 Финансы', '🏠 Дом', '🎨 Творчество', '💪 Здоровье', '📚 Знания', '🌟 Другое']

export default function Dreams() {
  const data = useStore()
  const [form, setForm] = useState({ title: '', description: '', category: '🌟 Другое', deadline: '' })
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const dreams = data.dreams || []

  const resetForm = () => {
    setForm({ title: '', description: '', category: '🌟 Другое', deadline: '' })
    setAdding(false)
    setEditingId(null)
  }

  const add = () => {
    if (!form.title.trim()) return
    if (editingId) {
      update({ dreams: dreams.map(d => d.id === editingId ? { ...d, ...form } : d) })
    } else {
      const d = { id: Date.now(), ...form, achieved: false, steps: [], goals: [], createdAt: new Date().toISOString() }
      update({ dreams: [...dreams, d] })
    }
    resetForm()
  }

  const startEdit = (dream) => {
    setForm({
      title: dream.title || '',
      description: dream.description || '',
      category: dream.category || '🌟 Другое',
      deadline: dream.deadline || '',
    })
    setEditingId(dream.id)
    setAdding(true)
  }

  const toggle = (id) => update({ dreams: dreams.map(d => d.id === id ? { ...d, achieved: !d.achieved } : d) })
  const remove = (id) => update({ dreams: dreams.filter(d => d.id !== id) })

  const addStep = (dreamId, stepText) => {
    update({ dreams: dreams.map(d => d.id === dreamId ? { ...d, steps: [...(d.steps||[]), { id: Date.now(), text: stepText, done: false }] } : d) })
  }

  const toggleStep = (dreamId, stepId) => {
    update({ dreams: dreams.map(d => d.id === dreamId ? { ...d, steps: (d.steps||[]).map(s => s.id === stepId ? {...s, done: !s.done} : s) } : d) })
  }

  const addGoal = (dreamId, title) => {
    update({
      dreams: dreams.map(d => d.id === dreamId ? {
        ...d,
        goals: [...(d.goals || []), { id: Date.now(), title, done: false, tasks: [] }],
      } : d),
    })
  }

  const addGoalTask = (dreamId, goalId, text) => {
    update({
      dreams: dreams.map(d => {
        if (d.id !== dreamId) return d
        return {
          ...d,
          goals: (d.goals || []).map(g => g.id === goalId ? {
            ...g,
            tasks: [...(g.tasks || []), { id: Date.now(), text, done: false }],
          } : g),
        }
      }),
    })
  }

  const toggleGoalTask = (dreamId, goalId, taskId) => {
    update({
      dreams: dreams.map(d => {
        if (d.id !== dreamId) return d
        return {
          ...d,
          goals: (d.goals || []).map(g => {
            if (g.id !== goalId) return g
            const tasks = (g.tasks || []).map(t => t.id === taskId ? { ...t, done: !t.done } : t)
            return { ...g, tasks, done: tasks.length > 0 && tasks.every(t => t.done) }
          }),
        }
      }),
    })
  }

  const linkTaskToToday = (dreamId, goalId, taskId, taskText) => {
    const todayKey = format(new Date(), 'yyyy-MM-dd')
    const weekly = data.weeklyTasks || {}
    const newTaskId = Date.now()
    update({
      weeklyTasks: {
        ...weekly,
        [todayKey]: [...(weekly[todayKey] || []), { id: newTaskId, text: taskText, done: false, priority: 'high', dreamId, goalId }],
      },
      dreams: dreams.map(d => {
        if (d.id !== dreamId) return d
        return {
          ...d,
          goals: (d.goals || []).map(g => g.id === goalId ? {
            ...g,
            tasks: (g.tasks || []).map(t => t.id === taskId ? { ...t, linkedTaskId: newTaskId } : t),
          } : g),
        }
      }),
    })
  }

  const active = dreams.filter(d => !d.achieved)
  const achieved = dreams.filter(d => d.achieved)

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        kicker={`${achieved.length} из ${dreams.length} достигнуто`}
        title="Мечты и цели" emoji="⭐" subtitle="куда ты идёшь"
        action={(
          <button onClick={() => { resetForm(); setAdding(true) }} className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity">
            <Star size={16} /> Мечта
          </button>
        )}
      />

      {adding && (
        <div className="glass rounded-2xl p-5 mb-6 space-y-3 animate-fade-in">
          <h3 className="text-white font-semibold">{editingId ? '✏️ Редактировать мечту' : '✨ Новая мечта'}</h3>
          <input value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))}
            placeholder="Моя мечта..." autoFocus
            className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/30 border border-white/20 text-sm" />
          <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))}
            placeholder="Опиши подробнее... Представь это уже свершившимся 🌟"
            rows={3}
            className="w-full bg-white/10 rounded-xl px-3 py-2 text-white/80 placeholder-white/30 border border-white/20 text-sm resize-none" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-white/40 text-xs mb-1">Категория</p>
              <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}
                className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
                {CATEGORIES.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
              </select>
            </div>
            <div>
              <p className="text-white/40 text-xs mb-1">К какому году?</p>
              <input type="date" value={form.deadline} onChange={e => setForm(f => ({...f, deadline: e.target.value}))}
                className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={add} className="flex-1 bg-amber-500 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors">{editingId ? 'Сохранить' : 'Добавить мечту'}</button>
            <button onClick={resetForm} className="flex-1 glass text-white/60 py-2.5 rounded-xl text-sm">Отмена</button>
          </div>
        </div>
      )}

      {active.length === 0 && !adding && (
        <div className="glass rounded-2xl p-12 text-center mb-6">
          <p className="text-5xl mb-3">🌙</p>
          <p className="text-white/60 font-medium">Мечты пока не добавлены</p>
          <p className="text-white/30 text-sm mt-1">Запиши свои самые смелые мечты!</p>
        </div>
      )}

      <div className="space-y-3">
        {active.map(dream => (
          <DreamCard key={dream.id} dream={dream}
            onToggle={toggle} onRemove={remove} onAddStep={addStep} onToggleStep={toggleStep} onEdit={startEdit}
            onAddGoal={addGoal} onAddGoalTask={addGoalTask} onToggleGoalTask={toggleGoalTask} onLinkTask={linkTaskToToday}
          />
        ))}
      </div>

      {achieved.length > 0 && (
        <div className="mt-6">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">🏆 Достигнуто</p>
          <div className="space-y-2">
            {achieved.map(dream => (
              <div key={dream.id} className="glass rounded-2xl p-4 opacity-60 flex items-center gap-3">
                <CheckCircle2 size={20} className="text-green-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-white/80 font-medium text-sm line-through">{dream.title}</p>
                  <p className="text-xs text-green-400">{dream.category}</p>
                </div>
                <button onClick={() => toggle(dream.id)} className="text-xs text-white/30 hover:text-white/60">↩</button>
                <button onClick={() => startEdit(dream)} className="text-white/20 hover:text-purple-400"><Pencil size={14} /></button>
                <button onClick={() => remove(dream.id)} className="text-white/20 hover:text-red-400"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function DreamCard({ dream, onToggle, onRemove, onAddStep, onToggleStep, onEdit, onAddGoal, onAddGoalTask, onToggleGoalTask, onLinkTask }) {
  const [newStep, setNewStep] = useState('')
  const [newGoal, setNewGoal] = useState('')
  const [newTaskByGoal, setNewTaskByGoal] = useState({})
  const steps = dream.steps || []
  const goals = dream.goals || []
  const doneSteps = steps.filter(s => s.done).length
  const pct = steps.length ? (doneSteps / steps.length) * 100 : 0

  return (
    <div className="glass rounded-2xl p-4 hover:bg-white/8 transition-all">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">🏠 Мечта</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">{dream.category}</span>
            {dream.deadline && <span className="text-xs text-white/30">до {dream.deadline}</span>}
          </div>
          <p className="text-white font-semibold text-lg">{dream.title}</p>
          {dream.description && <p className="text-white/50 text-sm mt-1 leading-relaxed">{dream.description}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={() => onToggle(dream.id)} className="p-1.5 text-white/30 hover:text-green-400 transition-colors" title="Достигнуто!">
            <CheckCircle2 size={16} />
          </button>
          <button onClick={() => onEdit(dream)} className="p-1.5 text-white/20 hover:text-purple-400 transition-colors" title="Редактировать">
            <Pencil size={16} />
          </button>
          <button onClick={() => onRemove(dream.id)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {goals.length > 0 && (
        <div className="mb-4 pl-2 border-l-2 border-amber-400/30 space-y-3">
          {goals.map((goal, gi) => (
            <div key={goal.id}>
              <div className="flex items-center gap-2 mb-1">
                {gi > 0 && <ArrowDown size={12} className="text-white/20 -ml-4" />}
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-400/20 text-blue-300">💰 Цель</span>
                <span className={`text-sm font-medium ${goal.done ? 'line-through text-white/40' : 'text-white/90'}`}>{goal.title}</span>
              </div>
              {(goal.tasks || []).length > 0 && (
                <ul className="ml-4 space-y-1 mt-1">
                  {goal.tasks.map(t => (
                    <li key={t.id} className="flex items-center gap-2 group">
                      <button onClick={() => onToggleGoalTask(dream.id, goal.id, t.id)}
                        className={`w-4 h-4 rounded-full border shrink-0 ${t.done ? 'border-green-400 bg-green-400' : 'border-white/30'}`} />
                      <span className={`text-xs flex-1 ${t.done ? 'line-through text-white/30' : 'text-white/70'}`}>✅ {t.text}</span>
                      {!t.linkedTaskId && !t.done && (
                        <button onClick={() => onLinkTask(dream.id, goal.id, t.id, t.text)}
                          className="opacity-0 group-hover:opacity-100 text-purple-400" title="В задачи на сегодня">
                          <Link2 size={12} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex gap-2 ml-4 mt-1">
                <input value={newTaskByGoal[goal.id] || ''} onChange={e => setNewTaskByGoal(s => ({ ...s, [goal.id]: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter' && newTaskByGoal[goal.id]?.trim()) { onAddGoalTask(dream.id, goal.id, newTaskByGoal[goal.id].trim()); setNewTaskByGoal(s => ({ ...s, [goal.id]: '' })) } }}
                  placeholder="+ Задача..."
                  className="flex-1 bg-white/5 rounded-lg px-2 py-1 text-xs text-white placeholder-white/25 border border-white/10" />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 mb-3">
        <input value={newGoal} onChange={e => setNewGoal(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && newGoal.trim()) { onAddGoal(dream.id, newGoal.trim()); setNewGoal('') } }}
          placeholder="+ Промежуточная цель (напр. Накопить 50000€)..."
          className="flex-1 bg-white/5 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/25 border border-white/10" />
        <button onClick={() => { if (newGoal.trim()) { onAddGoal(dream.id, newGoal.trim()); setNewGoal('') } }}
          className="px-3 bg-blue-500/40 rounded-xl text-white text-sm"><Plus size={14} /></button>
      </div>

      {steps.length > 0 && (
        <>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <ul className="space-y-1.5 mb-3">
            {steps.map(step => (
              <li key={step.id} className="flex items-center gap-2">
                <button onClick={() => onToggleStep(dream.id, step.id)}
                  className={`w-4 h-4 rounded-full border transition-all shrink-0 ${step.done ? 'border-amber-400 bg-amber-400' : 'border-white/30'}`} />
                <span className={`text-xs ${step.done ? 'line-through text-white/30' : 'text-white/70'}`}>{step.text}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="flex gap-2">
        <input value={newStep} onChange={e => setNewStep(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && newStep.trim()) { onAddStep(dream.id, newStep.trim()); setNewStep('') } }}
          placeholder="+ Шаг к мечте..."
          className="flex-1 bg-white/5 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/25 border border-white/10"
        />
        <button onClick={() => { if(newStep.trim()) { onAddStep(dream.id, newStep.trim()); setNewStep('') } }}
          className="px-3 bg-amber-500/50 rounded-xl text-white text-sm hover:bg-amber-500/70 transition-colors">
          <Plus size={14} />
        </button>
      </div>
    </div>
  )
}
