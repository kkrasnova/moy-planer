import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, Check, Code2, ExternalLink, ChevronDown, ChevronUp, Pencil } from 'lucide-react'
import { format } from 'date-fns'

const TECHS = ['JavaScript', 'TypeScript', 'React', 'Vue', 'Python', 'Node.js', 'CSS', 'SQL', 'Git', 'Docker', 'Swift', 'Kotlin', 'Другое']
const TYPES = ['📚 Курс', '🏆 Проект', '🔧 Навык', '📖 Книга', '🎯 Задача']

export default function CodeGoals() {
  const data = useStore()
  const [adding, setAdding] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ title: '', tech: 'JavaScript', type: '🎯 Задача', deadline: '', link: '', note: '' })
  const goals = data.codeGoals || []

  const resetForm = () => {
    setForm({ title: '', tech: 'JavaScript', type: '🎯 Задача', deadline: '', link: '', note: '' })
    setAdding(false)
    setEditingId(null)
  }

  const add = () => {
    if (!form.title.trim()) return
    if (editingId) {
      update({ codeGoals: goals.map(g => g.id === editingId ? { ...g, ...form } : g) })
    } else {
      const g = { id: Date.now(), ...form, done: false, steps: [], progress: 0, createdAt: new Date().toISOString() }
      update({ codeGoals: [...goals, g] })
    }
    resetForm()
  }

  const startEdit = (g) => {
    setForm({ title: g.title || '', tech: g.tech || 'JavaScript', type: g.type || '🎯 Задача', deadline: g.deadline || '', link: g.link || '', note: g.note || '' })
    setEditingId(g.id)
    setAdding(true)
  }

  const toggle = (id) => update({ codeGoals: goals.map(g => g.id === id ? {...g, done: !g.done} : g) })
  const remove = (id) => update({ codeGoals: goals.filter(g => g.id !== id) })

  const setProgress = (id, val) => update({ codeGoals: goals.map(g => g.id === id ? {...g, progress: Number(val)} : g) })

  const addStep = (id, text) => {
    update({ codeGoals: goals.map(g => g.id === id ? {...g, steps: [...(g.steps||[]), {id: Date.now(), text, done: false}]} : g) })
  }

  const toggleStep = (goalId, stepId) => {
    update({ codeGoals: goals.map(g => g.id === goalId ? {...g, steps: (g.steps||[]).map(s => s.id === stepId ? {...s, done: !s.done} : s)} : g) })
  }

  const active = goals.filter(g => !g.done)
  const done = goals.filter(g => g.done)

  const techColors = {
    'JavaScript': 'text-yellow-400', 'TypeScript': 'text-blue-400', 'React': 'text-cyan-400',
    'Python': 'text-green-400', 'CSS': 'text-pink-400', 'Vue': 'text-emerald-400',
  }

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        kicker={`${done.length} из ${goals.length} выполнено`}
        title="Цели в коде" emoji="💻" subtitle="расти как разработчик"
        action={(
          <button onClick={() => { resetForm(); setAdding(true) }} className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <Plus size={16} /> Цель
          </button>
        )}
      />

      {adding && (
        <div className="glass rounded-2xl p-4 mb-6 space-y-3 animate-fade-in">
          <input value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))}
            placeholder="Что хочу изучить / сделать..." autoFocus
            className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/30 border border-white/20 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <select value={form.tech} onChange={e => setForm(f => ({...f, tech: e.target.value}))}
              className="bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
              {TECHS.map(t => <option key={t} value={t} className="bg-gray-900">{t}</option>)}
            </select>
            <select value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))}
              className="bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
              {TYPES.map(t => <option key={t} value={t} className="bg-gray-900">{t}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <input type="date" value={form.deadline} onChange={e => setForm(f => ({...f, deadline: e.target.value}))}
              className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
            <input value={form.link} onChange={e => setForm(f => ({...f, link: e.target.value}))}
              placeholder="Ссылка (курс, репо...)"
              className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-white placeholder-white/30 border border-white/20 text-sm" />
          </div>
          <textarea value={form.note} onChange={e => setForm(f => ({...f, note: e.target.value}))}
            placeholder="Заметки..." rows={2}
            className="w-full bg-white/10 rounded-xl px-3 py-2 text-white/80 placeholder-white/30 border border-white/20 text-sm resize-none" />
          <div className="flex gap-2">
            <button onClick={add} className="flex-1 bg-indigo-500 text-white py-2 rounded-xl text-sm">{editingId ? 'Сохранить' : 'Добавить'}</button>
            <button onClick={resetForm} className="flex-1 glass text-white/60 py-2 rounded-xl text-sm">Отмена</button>
          </div>
        </div>
      )}

      {active.length === 0 && !adding && (
        <div className="glass rounded-2xl p-10 text-center mb-4">
          <p className="text-4xl mb-2">💻</p>
          <p className="text-white/40">Добавь свои цели в изучении кода!</p>
        </div>
      )}

      <div className="space-y-3">
        {active.map(g => {
          const isExpanded = expanded === g.id
          const steps = g.steps || []
          const doneSteps = steps.filter(s => s.done).length
          const tc = techColors[g.tech] || 'text-indigo-400'

          return (
            <div key={g.id} className="glass rounded-2xl overflow-hidden">
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <button onClick={() => toggle(g.id)} className={`w-6 h-6 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${g.done ? 'border-green-400 bg-green-400' : 'border-white/30 hover:border-indigo-400'}`}>
                    {g.done && <Check size={13} className="text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm">{g.title}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Code2 size={12} className={tc} />
                      <span className={`text-xs ${tc}`}>{g.tech}</span>
                      <span className="text-xs text-white/30">{g.type}</span>
                      {g.deadline && <span className="text-xs text-white/30">до {g.deadline}</span>}
                      {g.link && (
                        <a href={g.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline flex items-center gap-0.5">
                          <ExternalLink size={10} /> ссылка
                        </a>
                      )}
                    </div>

                    {/* Progress slider */}
                    <div className="mt-2 flex items-center gap-2">
                      <input type="range" min={0} max={100} value={g.progress || 0}
                        onChange={e => setProgress(g.id, e.target.value)}
                        className="flex-1 h-1.5 accent-indigo-400" />
                      <span className="text-xs text-white/40 w-8">{g.progress || 0}%</span>
                    </div>

                    {steps.length > 0 && (
                      <p className="text-xs text-white/30 mt-1">{doneSteps}/{steps.length} шагов</p>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => setExpanded(isExpanded ? null : g.id)} className="p-1.5 text-white/30 hover:text-white/60">
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    <button onClick={() => startEdit(g)} className="p-1.5 text-white/20 hover:text-purple-400">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => remove(g.id)} className="p-1.5 text-white/20 hover:text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-white/10 p-4 animate-fade-in">
                  {g.note && <p className="text-white/50 text-sm mb-3">{g.note}</p>}
                  <p className="text-white/40 text-xs mb-2">ШАГИ</p>
                  <ul className="space-y-1.5 mb-3">
                    {steps.map(s => (
                      <li key={s.id} className="flex items-center gap-2">
                        <button onClick={() => toggleStep(g.id, s.id)} className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-all ${s.done ? 'border-green-400 bg-green-400' : 'border-white/30'}`}>
                          {s.done && <Check size={10} className="text-white" />}
                        </button>
                        <span className={`text-xs ${s.done ? 'line-through text-white/30' : 'text-white/70'}`}>{s.text}</span>
                      </li>
                    ))}
                  </ul>
                  <StepInput onAdd={(t) => addStep(g.id, t)} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {done.length > 0 && (
        <div className="mt-6">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-2">✅ Выполнено</p>
          <div className="space-y-2">
            {done.map(g => (
              <div key={g.id} className="glass rounded-xl p-3 opacity-50 flex items-center gap-3">
                <Check size={16} className="text-green-400 shrink-0" />
                <span className="text-white/70 text-sm line-through flex-1">{g.title}</span>
                <span className={`text-xs ${techColors[g.tech] || 'text-indigo-400'}`}>{g.tech}</span>
                <button onClick={() => toggle(g.id)} className="text-xs text-white/30">↩</button>
                <button onClick={() => startEdit(g)} className="text-white/20 hover:text-purple-400"><Pencil size={12} /></button>
                <button onClick={() => remove(g.id)} className="text-white/20 hover:text-red-400"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StepInput({ onAdd }) {
  const [v, setV] = useState('')
  return (
    <div className="flex gap-2">
      <input value={v} onChange={e => setV(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && v.trim()) { onAdd(v.trim()); setV('') } }}
        placeholder="+ Добавить шаг..."
        className="flex-1 bg-white/5 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/25 border border-white/10" />
      <button onClick={() => { if(v.trim()) { onAdd(v.trim()); setV('') } }} className="px-3 bg-indigo-500/50 rounded-xl text-white hover:bg-indigo-500/70 transition-colors">
        <Plus size={14} />
      </button>
    </div>
  )
}
