import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Plus, Trash2, BookOpen, Search, Tag, Pencil, Check, X } from 'lucide-react'

const MOODS = ['😊', '😄', '😔', '😤', '😐', '🥰', '😰', '🤩']
const TAGS = ['📔 Обычный', '💭 Размышления', '🎉 Радость', '😔 Грусть', '🎯 Цели', '💜 Личное', '🌙 Перед сном', '☀️ Утро']

export default function Journal() {
  const data = useStore()
  const [text, setText] = useState('')
  const [mood, setMood] = useState('😊')
  const [tag, setTag] = useState(TAGS[0])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [showNew, setShowNew] = useState(false)
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({ text: '', mood: '😊', tag: TAGS[0] })

  const journal = data.journal || []

  const startEdit = (entry) => {
    setEditId(entry.id)
    setEditForm({ text: entry.text, mood: entry.mood, tag: entry.tag || TAGS[0] })
  }
  const cancelEdit = () => setEditId(null)
  const saveEdit = () => {
    if (!editForm.text.trim()) return
    update({ journal: journal.map(e => e.id === editId ? { ...e, text: editForm.text.trim(), mood: editForm.mood, tag: editForm.tag } : e) })
    setEditId(null)
  }

  const add = () => {
    if (!text.trim()) return
    const entry = {
      id: Date.now(),
      text: text.trim(),
      mood,
      tag,
      date: new Date().toISOString(),
    }
    update({ journal: [...journal, entry], xp: (data.xp || 0) + 10 })
    setText('')
    setMood('😊')
    setTag(TAGS[0])
    setShowNew(false)
  }

  const remove = (id) => {
    update({ journal: journal.filter(e => e.id !== id) })
    if (selected?.id === id) setSelected(null)
  }

  const filtered = journal.filter(e =>
    e.text.toLowerCase().includes(search.toLowerCase()) ||
    e.tag?.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        kicker={`${journal.length} записей`}
        title="Дневник" emoji="📔" subtitle="фиксируй моменты"
        action={(
          <button onClick={() => setShowNew(v => !v)}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 shadow-lg">
            <Plus size={16} /> Запись
          </button>
        )}
      />

      {/* New entry form */}
      {showNew && (
        <div className="glass rounded-2xl p-5 mb-5 animate-scale-in neon-border">
          <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Новая запись</p>

          <div className="flex gap-2 flex-wrap mb-3">
            {MOODS.map(m => (
              <button key={m} onClick={() => setMood(m)}
                className={`w-9 h-9 rounded-xl text-xl transition-all hover:scale-110 ${mood === m ? 'bg-white/25 ring-2 ring-purple-400 scale-110' : 'bg-white/8 hover:bg-white/14'}`}>
                {m}
              </button>
            ))}
          </div>

          <div className="flex gap-2 flex-wrap mb-3">
            {TAGS.map(t => (
              <button key={t} onClick={() => setTag(t)}
                className={`px-3 py-1 rounded-full text-xs transition-all ${tag === t ? 'bg-purple-500 text-white' : 'glass text-white/45 hover:text-white/70'}`}>
                {t}
              </button>
            ))}
          </div>

          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="О чём думаешь сегодня? Что чувствуешь? Что произошло важного?..."
            rows={5}
            className="w-full bg-white/6 border border-white/10 focus:border-purple-500/50 rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm resize-none transition-colors mb-3" />

          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowNew(false)} className="px-4 py-2 glass rounded-xl text-white/50 text-sm hover:text-white/80">
              Отмена
            </button>
            <button onClick={add} disabled={!text.trim()}
              className="px-5 py-2 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:shadow-lg transition-all hover:scale-105">
              Сохранить запись
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      {journal.length > 0 && (
        <div className="relative mb-4">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Поиск по записям..."
            className="w-full glass rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/25 border-0" />
        </div>
      )}

      {/* Entries */}
      {filtered.length === 0 && !showNew ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-4xl mb-3">📔</p>
          <p className="text-white/50 font-medium">Дневник пуст</p>
          <p className="text-white/25 text-sm mt-1">Начни записывать свои мысли и чувства</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry, idx) => (
            <div key={entry.id}
              className={`glass rounded-2xl p-4 card-hover animate-fade-up ${editId !== entry.id ? 'cursor-pointer' : ''} ${selected?.id === entry.id ? 'ring-1 ring-purple-400/50' : ''}`}
              style={{ animationDelay: `${idx * 0.04}s` }}
              onClick={() => { if (editId !== entry.id) setSelected(selected?.id === entry.id ? null : entry) }}>
              {editId === entry.id ? (
                <div className="space-y-3" onClick={e => e.stopPropagation()}>
                  <div className="flex gap-2 flex-wrap">
                    {MOODS.map(m => (
                      <button key={m} onClick={() => setEditForm(f => ({ ...f, mood: m }))}
                        className={`w-8 h-8 rounded-lg text-lg transition-all ${editForm.mood === m ? 'bg-white/25 ring-2 ring-purple-400' : 'bg-white/8 hover:bg-white/14'}`}>
                        {m}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {TAGS.map(t => (
                      <button key={t} onClick={() => setEditForm(f => ({ ...f, tag: t }))}
                        className={`px-2.5 py-1 rounded-full text-xs transition-all ${editForm.tag === t ? 'bg-purple-500 text-white' : 'glass text-white/45 hover:text-white/70'}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                  <textarea value={editForm.text} onChange={e => setEditForm(f => ({ ...f, text: e.target.value }))} rows={5} autoFocus
                    className="w-full bg-white/6 border border-white/10 rounded-xl px-4 py-3 text-white text-sm resize-none" />
                  <div className="flex gap-2 justify-end">
                    <button onClick={cancelEdit} className="px-4 py-2 glass rounded-xl text-white/50 text-sm flex items-center gap-1"><X size={14} /> Отмена</button>
                    <button onClick={saveEdit} className="px-5 py-2 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl text-sm font-medium flex items-center gap-1"><Check size={14} /> Сохранить</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-2xl mt-0.5">{entry.mood}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white/30 text-xs">{format(new Date(entry.date), 'd MMM yyyy, HH:mm', { locale: ru })}</span>
                        {entry.tag && <span className="text-white/30 text-xs">{entry.tag}</span>}
                      </div>
                      <p className={`text-white/75 text-sm leading-relaxed ${selected?.id === entry.id ? '' : 'line-clamp-2'}`}>
                        {entry.text}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0 mt-0.5">
                    <button onClick={e => { e.stopPropagation(); startEdit(entry) }}
                      className="text-white/15 hover:text-purple-400 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); remove(entry.id) }}
                      className="text-white/15 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
