import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, ChevronDown, Pencil } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import InlineEditor from '../components/InlineEditor'

const MOODS = ['😊', '😌', '😐', '😔', '😤', '😰', '🥹', '💪', '🌟', '💭']

export default function Thoughts() {
  const data = useStore()
  const [text, setText] = useState('')
  const [mood, setMood] = useState('😊')
  const [expanded, setExpanded] = useState(null)
  const [editId, setEditId] = useState(null)
  const thoughts = data.thoughts || []

  const saveEdit = ({ text, emoji }) => {
    update({ thoughts: thoughts.map(t => t.id === editId ? { ...t, text, mood: emoji } : t) })
    setEditId(null)
  }

  const add = () => {
    if (!text.trim()) return
    const t = { id: Date.now(), text: text.trim(), mood, createdAt: new Date().toISOString() }
    update({ thoughts: [...thoughts, t] })
    setText('')
  }

  const remove = (id) => update({ thoughts: thoughts.filter(t => t.id !== id) })

  const byDate = thoughts.reduce((acc, t) => {
    const d = format(new Date(t.createdAt), 'd MMMM yyyy', { locale: ru })
    if (!acc[d]) acc[d] = []
    acc[d].unshift(t)
    return acc
  }, {})

  const dates = Object.keys(byDate).reverse()

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Мои мысли" emoji="🧠" subtitle="выгрузи голову на бумагу" />

      {/* Add entry */}
      <div className="glass rounded-2xl p-4 mb-6 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-white/50 text-xs">Настроение:</p>
          <div className="flex gap-1">
            {MOODS.map(m => (
              <button key={m} onClick={() => setMood(m)}
                className={`text-lg rounded-lg p-1 transition-transform ${mood === m ? 'scale-125 bg-white/10' : 'opacity-40 hover:opacity-80'}`}>
                {m}
              </button>
            ))}
          </div>
        </div>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={`${mood} Что у тебя на душе? Запиши свои мысли...`}
          rows={4}
          className="w-full bg-white/5 rounded-xl p-3 text-white placeholder-white/30 resize-none text-sm border border-white/10 leading-relaxed"
        />
        <button onClick={add} disabled={!text.trim()}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-2.5 rounded-xl text-sm font-medium disabled:opacity-30 hover:opacity-90 transition-opacity">
          ✍️ Записать мысль
        </button>
      </div>

      {/* Entries by date */}
      {dates.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-4xl mb-2">🌸</p>
          <p className="text-white/40">Здесь будут твои мысли</p>
          <p className="text-white/25 text-sm">Пиши каждый день — это освобождает!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {dates.map(date => (
            <div key={date}>
              <button onClick={() => setExpanded(expanded === date ? null : date)}
                className="flex items-center gap-2 mb-2 w-full text-left">
                <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">{date}</p>
                <div className="flex-1 h-px bg-white/10" />
                <ChevronDown size={14} className={`text-white/30 transition-transform ${expanded !== date ? '-rotate-90' : ''}`} />
              </button>
              {expanded !== date && (
                <div className="space-y-2">
                  {byDate[date].map(t => (
                    <div key={t.id} className="glass rounded-2xl p-4 group hover:bg-white/8 transition-all animate-fade-in">
                      {editId === t.id ? (
                        <InlineEditor initialText={t.text} emojis={MOODS} initialEmoji={t.mood} rows={4}
                          onSave={saveEdit} onCancel={() => setEditId(null)} />
                      ) : (
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{t.mood}</span>
                          <div className="flex-1">
                            <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">{t.text}</p>
                            <p className="text-white/25 text-xs mt-2">{format(new Date(t.createdAt), 'HH:mm', { locale: ru })}</p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button onClick={() => setEditId(t.id)} className="text-white/20 hover:text-purple-400 opacity-0 group-hover:opacity-100 transition-all">
                              <Pencil size={14} />
                            </button>
                            <button onClick={() => remove(t.id)} className="text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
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
          ))}
        </div>
      )}
    </div>
  )
}
