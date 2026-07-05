import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, Heart, Tag, Pencil, Check, X } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import PageHeader from '../components/PageHeader'

const TAGS =['💡 Идея', '🚀 Проект', '🎨 Творчество', '💼 Карьера', '🌍 Путешествие', '📚 Учёба', '💸 Финансы', '🎵 Музыка']

export default function Ideas() {
  const data = useStore()
  const [text, setText] = useState('')
  const [tag, setTag] = useState('💡 Идея')
  const [search, setSearch] = useState('')
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const [editTag, setEditTag] = useState('')
  const ideas = data.ideas || []

  const add = () => {
    if (!text.trim()) return
    const idea = { id: Date.now(), text: text.trim(), tag, liked: false, createdAt: new Date().toISOString() }
    update({ ideas: [...ideas, idea] })
    setText('')
  }

  const remove = (id) => update({ ideas: ideas.filter(i => i.id !== id) })
  const toggleLike = (id) => update({ ideas: ideas.map(i => i.id === id ? { ...i, liked: !i.liked } : i) })

  const startEdit = (idea) => { setEditId(idea.id); setEditText(idea.text); setEditTag(idea.tag) }
  const cancelEdit = () => { setEditId(null); setEditText(''); setEditTag('') }
  const saveEdit = () => {
    if (!editText.trim()) return
    update({ ideas: ideas.map(i => i.id === editId ? { ...i, text: editText.trim(), tag: editTag } : i) })
    cancelEdit()
  }

  const filtered = ideas.filter(i =>
    i.text.toLowerCase().includes(search.toLowerCase()) ||
    i.tag.toLowerCase().includes(search.toLowerCase())
  ).reverse()

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader kicker={`${ideas.length} идей сохранено`} title="Идеи" emoji="💡" subtitle="лови вдохновение" />

      {/* Add */}
      <div className="glass rounded-2xl p-4 mb-6 space-y-3">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Запиши идею, пока не забыла... ✨"
          rows={3}
          className="w-full bg-white/5 rounded-xl p-3 text-white placeholder-white/30 resize-none text-sm border border-white/10"
        />
        <div className="flex gap-2 flex-wrap">
          {TAGS.map(t => (
            <button key={t} onClick={() => setTag(t)}
              className={`px-3 py-1 rounded-xl text-xs transition-colors ${tag === t ? 'bg-yellow-400/30 text-yellow-300 border border-yellow-400/40' : 'glass text-white/40 hover:text-white/70'}`}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={add} disabled={!text.trim()}
          className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white py-2.5 rounded-xl text-sm font-medium disabled:opacity-30 hover:opacity-90 transition-opacity">
          💡 Сохранить идею
        </button>
      </div>

      {/* Search */}
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="🔍 Поиск по идеям..."
        className="w-full glass rounded-xl px-4 py-2.5 text-white placeholder-white/30 text-sm mb-4 border-0"
      />

      {/* Ideas list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="text-4xl mb-2">💭</p>
            <p className="text-white/40">Идей пока нет</p>
          </div>
        )}
        {filtered.map(idea => (
          <div key={idea.id} className="glass rounded-2xl p-4 group hover:bg-white/8 transition-all animate-fade-in">
            {editId === idea.id ? (
              <div className="space-y-3">
                <textarea value={editText} onChange={e => setEditText(e.target.value)} rows={3} autoFocus
                  className="w-full bg-white/5 rounded-xl p-3 text-white placeholder-white/30 resize-none text-sm border border-white/10" />
                <div className="flex gap-2 flex-wrap">
                  {TAGS.map(t => (
                    <button key={t} onClick={() => setEditTag(t)}
                      className={`px-3 py-1 rounded-xl text-xs transition-colors ${editTag === t ? 'bg-yellow-400/30 text-yellow-300 border border-yellow-400/40' : 'glass text-white/40 hover:text-white/70'}`}>
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 bg-purple-500 text-white py-2 rounded-xl text-sm font-medium hover:bg-purple-600 transition-colors flex items-center justify-center gap-1"><Check size={15} /> Сохранить</button>
                  <button onClick={cancelEdit} className="flex-1 glass text-white/60 py-2 rounded-xl text-sm hover:text-white transition-colors flex items-center justify-center gap-1"><X size={15} /> Отмена</button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-300 mb-2">{idea.tag}</span>
                  <p className="text-white/85 text-sm leading-relaxed">{idea.text}</p>
                  <p className="text-white/25 text-xs mt-2">{format(new Date(idea.createdAt), 'd MMM yyyy, HH:mm', { locale: ru })}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => toggleLike(idea.id)} className={`p-1.5 rounded-lg transition-colors ${idea.liked ? 'text-red-400' : 'text-white/20 hover:text-red-400'}`}>
                    <Heart size={15} fill={idea.liked ? 'currentColor' : 'none'} />
                  </button>
                  <button onClick={() => startEdit(idea)} className="p-1.5 rounded-lg text-white/20 hover:text-purple-400 opacity-0 group-hover:opacity-100 transition-all">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(idea.id)} className="p-1.5 rounded-lg text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
