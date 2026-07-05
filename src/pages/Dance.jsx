import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, Check, Music2, Youtube, Clock, Pencil } from 'lucide-react'
import { format } from 'date-fns'

const STYLES = ['💃 Бачата', '🎵 Сальса', '🩰 Балет', '🔥 Ча-ча-ча', '🌹 Танго', '🎤 Хип-хоп', '✨ Своб. стиль', '🎭 Другое']
const LEVELS = ['Начинающий', 'Средний', 'Продвинутый', 'Профи']

export default function Dance() {
  const data = useStore()
  const [tab, setTab] = useState('goals')
  const goals = data.danceGoals || []

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Танцы" emoji="💃" subtitle="цели, репертуар, прогресс" />

      <div className="flex gap-2 mb-6">
        {[['goals', '🎯 Цели'], ['routines', '🎵 Репертуар'], ['sessions', '🕐 Тренировки']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === id ? 'bg-rose-500/80 text-white' : 'glass text-white/50 hover:text-white/80'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'goals' && <DanceGoals goals={goals} data={data} />}
      {tab === 'routines' && <DanceRoutines data={data} />}
      {tab === 'sessions' && <DanceSessions data={data} />}
    </div>
  )
}

function DanceGoals({ goals, data }) {
  const [form, setForm] = useState({ title: '', style: '💃 Бачата', deadline: '', level: 'Начинающий', note: '' })
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const resetForm = () => {
    setForm({ title: '', style: '💃 Бачата', deadline: '', level: 'Начинающий', note: '' })
    setAdding(false)
    setEditingId(null)
  }

  const add = () => {
    if (!form.title.trim()) return
    if (editingId) {
      update({ danceGoals: goals.map(g => g.id === editingId ? { ...g, ...form } : g) })
    } else {
      update({ danceGoals: [...goals, { id: Date.now(), ...form, done: false, createdAt: new Date().toISOString() }] })
    }
    resetForm()
  }

  const startEdit = (g) => {
    setForm({ title: g.title || '', style: g.style || '💃 Бачата', deadline: g.deadline || '', level: g.level || 'Начинающий', note: g.note || '' })
    setEditingId(g.id)
    setAdding(true)
  }

  const toggle = (id) => update({ danceGoals: goals.map(g => g.id === id ? {...g, done: !g.done} : g) })
  const remove = (id) => update({ danceGoals: goals.filter(g => g.id !== id) })

  return (
    <div className="space-y-3">
      <button onClick={() => { resetForm(); setAdding(true) }} className="w-full glass border-2 border-dashed border-white/20 rounded-2xl p-4 text-white/40 hover:text-white/70 hover:border-white/30 transition-all flex items-center justify-center gap-2">
        <Plus size={18} /> Добавить цель в танцах
      </button>

      {adding && (
        <div className="glass rounded-2xl p-4 space-y-3 animate-fade-in">
          <input value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))}
            placeholder="Чему хочу научиться..." autoFocus
            className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/30 border border-white/20 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <select value={form.style} onChange={e => setForm(f => ({...f, style: e.target.value}))}
              className="bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
              {STYLES.map(s => <option key={s} value={s} className="bg-gray-900">{s}</option>)}
            </select>
            <select value={form.level} onChange={e => setForm(f => ({...f, level: e.target.value}))}
              className="bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
              {LEVELS.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
            </select>
          </div>
          <input type="date" value={form.deadline} onChange={e => setForm(f => ({...f, deadline: e.target.value}))}
            className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
          <textarea value={form.note} onChange={e => setForm(f => ({...f, note: e.target.value}))}
            placeholder="Заметки, ссылки, идеи..."
            rows={2} className="w-full bg-white/10 rounded-xl px-3 py-2 text-white/80 placeholder-white/30 border border-white/20 text-sm resize-none" />
          <div className="flex gap-2">
            <button onClick={add} className="flex-1 bg-rose-500 text-white py-2 rounded-xl text-sm">{editingId ? 'Сохранить' : 'Добавить'}</button>
            <button onClick={resetForm} className="flex-1 glass text-white/60 py-2 rounded-xl text-sm">Отмена</button>
          </div>
        </div>
      )}

      {goals.length === 0 && !adding && (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-4xl mb-2">💃</p>
          <p className="text-white/40">Добавь первую цель в танцах!</p>
        </div>
      )}

      {goals.map(g => (
        <div key={g.id} className={`glass rounded-2xl p-4 flex items-start gap-3 group ${g.done ? 'opacity-60' : ''}`}>
          <button onClick={() => toggle(g.id)} className={`w-6 h-6 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${g.done ? 'border-green-400 bg-green-400' : 'border-white/30 hover:border-rose-400'}`}>
            {g.done && <Check size={13} className="text-white" />}
          </button>
          <div className="flex-1">
            <p className={`font-medium text-sm ${g.done ? 'line-through text-white/40' : 'text-white'}`}>{g.title}</p>
            <div className="flex gap-2 mt-1 flex-wrap">
              <span className="text-xs text-rose-300/60">{g.style}</span>
              <span className="text-xs text-white/30">{g.level}</span>
              {g.deadline && <span className="text-xs text-white/30">до {g.deadline}</span>}
            </div>
            {g.note && <p className="text-white/40 text-xs mt-1">{g.note}</p>}
          </div>
          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
            <button onClick={() => startEdit(g)} className="text-white/20 hover:text-purple-400">
              <Pencil size={14} />
            </button>
            <button onClick={() => remove(g.id)} className="text-white/20 hover:text-red-400">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function DanceRoutines({ data }) {
  const [text, setText] = useState('')
  const [link, setLink] = useState('')
  const [style, setStyle] = useState('💃 Бачата')
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', link: '', style: '💃 Бачата' })
  const routines = data.danceRoutines || []

  const add = () => {
    if (!text.trim()) return
    update({ danceRoutines: [...routines, { id: Date.now(), name: text.trim(), link, style, learned: false, createdAt: new Date().toISOString() }] })
    setText(''); setLink('')
  }

  const startEdit = (r) => { setEditId(r.id); setEditForm({ name: r.name, link: r.link || '', style: r.style }) }
  const cancelEdit = () => setEditId(null)
  const saveEdit = () => {
    if (!editForm.name.trim()) return
    update({ danceRoutines: routines.map(r => r.id === editId ? { ...r, name: editForm.name.trim(), link: editForm.link, style: editForm.style } : r) })
    setEditId(null)
  }

  const toggle = (id) => update({ danceRoutines: routines.map(r => r.id === id ? {...r, learned: !r.learned} : r) })
  const remove = (id) => update({ danceRoutines: routines.filter(r => r.id !== id) })

  return (
    <div className="space-y-3">
      <div className="glass rounded-2xl p-4 space-y-2">
        <input value={text} onChange={e => setText(e.target.value)}
          placeholder="Название связки/хореографии..."
          className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/30 border border-white/20 text-sm" />
        <div className="flex gap-2">
          <select value={style} onChange={e => setStyle(e.target.value)}
            className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
            {STYLES.map(s => <option key={s} value={s} className="bg-gray-900">{s}</option>)}
          </select>
          <input value={link} onChange={e => setLink(e.target.value)}
            placeholder="Ссылка YouTube..." className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-white placeholder-white/30 border border-white/20 text-sm" />
        </div>
        <button onClick={add} className="w-full bg-rose-500/80 text-white py-2 rounded-xl text-sm hover:bg-rose-500 transition-colors">+ Добавить в репертуар</button>
      </div>

      {routines.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center"><p className="text-3xl mb-2">🎵</p><p className="text-white/40 text-sm">Добавляй связки и хореографии!</p></div>
      ) : (
        routines.map(r => (
          <div key={r.id} className={`glass rounded-2xl p-4 group ${r.learned ? 'opacity-60' : ''}`}>
            {editId === r.id ? (
              <div className="space-y-2">
                <input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} autoFocus
                  className="w-full bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
                <div className="flex gap-2">
                  <select value={editForm.style} onChange={e => setEditForm(f => ({ ...f, style: e.target.value }))}
                    className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm">
                    {STYLES.map(s => <option key={s} value={s} className="bg-gray-900">{s}</option>)}
                  </select>
                  <input value={editForm.link} onChange={e => setEditForm(f => ({ ...f, link: e.target.value }))}
                    placeholder="Ссылка YouTube..." className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-white placeholder-white/30 border border-white/20 text-sm" />
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 bg-rose-500 text-white py-1.5 rounded-lg text-xs">Сохранить</button>
                  <button onClick={cancelEdit} className="flex-1 glass text-white/60 py-1.5 rounded-lg text-xs">Отмена</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button onClick={() => toggle(r.id)} className={`w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center ${r.learned ? 'border-green-400 bg-green-400' : 'border-white/30'}`}>
                  {r.learned && <Check size={13} className="text-white" />}
                </button>
                <Music2 size={16} className="text-rose-400 shrink-0" />
                <div className="flex-1">
                  <p className={`text-sm font-medium ${r.learned ? 'line-through text-white/40' : 'text-white'}`}>{r.name}</p>
                  <span className="text-xs text-white/30">{r.style}</span>
                  {r.link && <a href={r.link} target="_blank" rel="noreferrer" className="ml-2 text-xs text-blue-400 hover:underline">▶ смотреть</a>}
                </div>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => startEdit(r)} className="text-white/20 hover:text-purple-400"><Pencil size={14} /></button>
                  <button onClick={() => remove(r.id)} className="text-white/20 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}

function DanceSessions({ data }) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [duration, setDuration] = useState(60)
  const [note, setNote] = useState('')
  const [editingId, setEditingId] = useState(null)
  const sessions = data.danceSessions || []

  const add = () => {
    if (!date) return
    if (editingId) {
      update({ danceSessions: sessions.map(s => s.id === editingId ? { ...s, date, duration: Number(duration), note } : s) })
    } else {
      update({ danceSessions: [...sessions, { id: Date.now(), date, duration: Number(duration), note, createdAt: new Date().toISOString() }] })
    }
    setNote(''); setEditingId(null)
  }

  const startEdit = (s) => {
    setDate(s.date); setDuration(s.duration); setNote(s.note || ''); setEditingId(s.id)
  }
  const remove = (id) => update({ danceSessions: sessions.filter(s => s.id !== id) })

  const totalHours = sessions.reduce((sum, s) => sum + s.duration, 0)

  return (
    <div className="space-y-3">
      <div className="glass rounded-2xl p-4 space-y-2">
        <h3 className="text-white/60 text-sm">Записать тренировку</h3>
        <div className="flex gap-2">
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className="flex-1 bg-white/10 rounded-xl px-3 py-2 text-white border border-white/20 text-sm" />
          <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 border border-white/20">
            <Clock size={14} className="text-white/40" />
            <input type="number" value={duration} onChange={e => setDuration(e.target.value)} min={15} max={300} step={15}
              className="w-16 bg-transparent text-white text-sm text-center" />
            <span className="text-white/40 text-xs">мин</span>
          </div>
        </div>
        <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Что отработала, как прошло..."
          rows={2} className="w-full bg-white/10 rounded-xl px-3 py-2 text-white/80 placeholder-white/30 border border-white/20 text-sm resize-none" />
        <div className="flex gap-2">
          <button onClick={add} className="flex-1 bg-rose-500/80 text-white py-2 rounded-xl text-sm hover:bg-rose-500 transition-colors">{editingId ? '✓ Сохранить' : '✓ Записать'}</button>
          {editingId && <button onClick={() => { setEditingId(null); setNote('') }} className="px-4 glass text-white/60 py-2 rounded-xl text-sm">Отмена</button>}
        </div>
      </div>

      <div className="glass rounded-2xl p-4 flex gap-6">
        <div><p className="text-white/40 text-xs">Тренировок</p><p className="text-white font-bold text-xl">{sessions.length}</p></div>
        <div><p className="text-white/40 text-xs">Всего часов</p><p className="text-white font-bold text-xl">{Math.round(totalHours/60)}</p></div>
      </div>

      {sessions.slice().reverse().map(s => (
        <div key={s.id} className="glass rounded-2xl p-3 flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex flex-col items-center justify-center">
            <span className="text-white text-xs font-bold">{s.duration}</span>
            <span className="text-white/40 text-xs">мин</span>
          </div>
          <div className="flex-1">
            <p className="text-white/70 text-sm">{s.date}</p>
            {s.note && <p className="text-white/40 text-xs">{s.note}</p>}
          </div>
          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
            <button onClick={() => startEdit(s)} className="text-white/20 hover:text-purple-400"><Pencil size={14} /></button>
            <button onClick={() => remove(s.id)} className="text-white/20 hover:text-red-400"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  )
}
