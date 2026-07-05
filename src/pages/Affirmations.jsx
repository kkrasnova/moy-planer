import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, Sparkles, Heart, RefreshCw, Pencil, Check, X } from 'lucide-react'

const DEFAULT_AFFIRMATIONS = [
  'Я способна на всё, что задумаю',
  'Я расту и развиваюсь каждый день',
  'Я достойна всего хорошего',
  'Моя энергия бесконечна и я полна сил',
  'Я верю в себя и свои возможности',
  'Каждый день я становлюсь лучше',
  'Я привлекаю в жизнь только хорошее',
  'Мои мечты сбываются',
  'Я окружена любовью и поддержкой',
  'Я умная, красивая и талантливая',
]

const CATEGORIES = ['💜 Уверенность', '🌱 Рост', '💪 Сила', '🎯 Цели', '❤️ Любовь', '✨ Успех']
const GRADIENTS = [
  'from-purple-500/20 to-pink-500/20',
  'from-blue-500/20 to-indigo-500/20',
  'from-green-500/20 to-teal-500/20',
  'from-yellow-500/20 to-orange-500/20',
  'from-red-500/20 to-rose-500/20',
  'from-cyan-500/20 to-sky-500/20',
]

export default function Affirmations() {
  const data = useStore()
  const [text, setText] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [featured, setFeatured] = useState(() => Math.floor(Math.random() * DEFAULT_AFFIRMATIONS.length))
  const [liked, setLiked] = useState(new Set())
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const [editCat, setEditCat] = useState(CATEGORIES[0])

  const affirmations = data.affirmations || []
  const allList = [...DEFAULT_AFFIRMATIONS.map((t, i) => ({ id: `default-${i}`, text: t, category: CATEGORIES[i % CATEGORIES.length], isDefault: true })), ...affirmations]

  const add = () => {
    if (!text.trim()) return
    const aff = { id: Date.now(), text: text.trim(), category, date: new Date().toISOString() }
    update({ affirmations: [...affirmations, aff], xp: (data.xp || 0) + 5 })
    setText('')
  }

  const remove = (id) => {
    update({ affirmations: affirmations.filter(a => a.id !== id) })
  }

  const startEdit = (aff) => { setEditId(aff.id); setEditText(aff.text); setEditCat(aff.category) }
  const cancelEdit = () => setEditId(null)
  const saveEdit = () => {
    if (!editText.trim()) return
    update({ affirmations: affirmations.map(a => a.id === editId ? { ...a, text: editText.trim(), category: editCat } : a) })
    setEditId(null)
  }

  const toggleLike = (id) => {
    const next = new Set(liked)
    next.has(id) ? next.delete(id) : next.add(id)
    setLiked(next)
  }

  const featured_aff = allList[featured % allList.length]

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Аффирмации" emoji="✨" subtitle="слова, которые меняют жизнь" />

      {/* Featured */}
      <div className="glass rounded-2xl p-6 mb-5 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(236,72,153,0.12))' }}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl" />
        <div className="relative">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-pink-400 animate-pulse-slow" /> Аффирмация момента
          </p>
          <p className="text-white text-xl font-semibold leading-relaxed mb-4 italic">
            "✨ {featured_aff?.text}"
          </p>
          <div className="flex items-center justify-between">
            <span className="text-white/30 text-xs">{featured_aff?.category}</span>
            <button onClick={() => setFeatured(i => (i + 1) % allList.length)}
              className="flex items-center gap-1 text-purple-400 text-xs hover:text-purple-300 transition-colors">
              <RefreshCw size={12} /> Другая
            </button>
          </div>
        </div>
      </div>

      {/* Add new */}
      <div className="glass rounded-2xl p-4 mb-5">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Добавить свою</p>
        <div className="flex gap-2 flex-wrap mb-3">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-3 py-1 rounded-full text-xs transition-all ${category === c ? 'bg-pink-500 text-white' : 'glass text-white/45 hover:text-white/70'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && add()}
            placeholder="Моя аффирмация..."
            className="flex-1 bg-white/6 border border-white/10 focus:border-pink-500/50 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 transition-colors" />
          <button onClick={add} disabled={!text.trim()}
            className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-105 transition-all">
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* All affirmations */}
      <div className="space-y-2.5">
        {allList.map((aff, idx) => (
          <div key={aff.id}
            className={`rounded-2xl p-4 animate-fade-up flex items-start gap-3 group transition-all hover:scale-[1.01]`}
            style={{
              background: `linear-gradient(135deg, ${GRADIENTS[idx % GRADIENTS.length].includes('purple') ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.04)'}, rgba(255,255,255,0.03))`,
              border: '1px solid rgba(255,255,255,0.08)',
              animationDelay: `${idx * 0.04}s`
            }}>
            <button onClick={() => toggleLike(aff.id)}
              className={`shrink-0 mt-0.5 transition-all hover:scale-125 ${liked.has(aff.id) ? 'text-red-400 animate-heartbeat' : 'text-white/20 hover:text-red-400'}`}>
              <Heart size={15} fill={liked.has(aff.id) ? 'currentColor' : 'none'} />
            </button>
            {editId === aff.id ? (
              <div className="flex-1 space-y-2">
                <textarea value={editText} onChange={e => setEditText(e.target.value)} rows={2} autoFocus
                  className="w-full bg-white/6 border border-white/10 rounded-lg px-3 py-2 text-white text-sm resize-none" />
                <div className="flex gap-1.5 flex-wrap">
                  {CATEGORIES.map(c => (
                    <button key={c} onClick={() => setEditCat(c)}
                      className={`px-2.5 py-1 rounded-full text-xs transition-all ${editCat === c ? 'bg-pink-500 text-white' : 'glass text-white/45 hover:text-white/70'}`}>
                      {c}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 bg-pink-500 text-white py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                  <button onClick={cancelEdit} className="flex-1 glass text-white/60 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                </div>
              </div>
            ) : (
              <div className="flex-1">
                <p className="text-white/80 text-sm leading-relaxed">{aff.text}</p>
                <p className="text-white/25 text-xs mt-1">{aff.category}</p>
              </div>
            )}
            {!aff.isDefault && editId !== aff.id && (
              <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => startEdit(aff)} className="text-white/10 hover:text-purple-400 transition-colors">
                  <Pencil size={13} />
                </button>
                <button onClick={() => remove(aff.id)} className="text-white/10 hover:text-red-400 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
