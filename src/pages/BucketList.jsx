import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Target, Plus, Trash2, Check, Sparkles, Filter, Star, Pencil, X } from 'lucide-react'

const CATEGORIES = [
  { key: 'travel', emoji: '✈️', label: 'Путешествия', color: 'text-blue-400', bg: 'rgba(59,130,246,0.15)' },
  { key: 'adventure', emoji: '🏔️', label: 'Приключения', color: 'text-orange-400', bg: 'rgba(249,115,22,0.15)' },
  { key: 'career', emoji: '💼', label: 'Карьера', color: 'text-indigo-400', bg: 'rgba(99,102,241,0.15)' },
  { key: 'love', emoji: '❤️', label: 'Отношения', color: 'text-rose-400', bg: 'rgba(244,63,94,0.15)' },
  { key: 'health', emoji: '💪', label: 'Здоровье', color: 'text-green-400', bg: 'rgba(34,197,94,0.15)' },
  { key: 'creative', emoji: '🎨', label: 'Творчество', color: 'text-pink-400', bg: 'rgba(236,72,153,0.15)' },
  { key: 'learning', emoji: '📚', label: 'Обучение', color: 'text-yellow-400', bg: 'rgba(234,179,8,0.15)' },
  { key: 'family', emoji: '👨‍👩‍👧', label: 'Семья', color: 'text-amber-400', bg: 'rgba(251,191,36,0.15)' },
  { key: 'fun', emoji: '🎉', label: 'Веселье', color: 'text-purple-400', bg: 'rgba(139,92,246,0.15)' },
  { key: 'giving', emoji: '🤝', label: 'Помощь', color: 'text-cyan-400', bg: 'rgba(6,182,212,0.15)' },
]

const INSPIRATIONS = [
  '✈️ Побывать в 10 разных странах',
  '🌊 Научиться серфингу',
  '📖 Написать книгу или дневник',
  '🎸 Выучить музыкальный инструмент',
  '🏔️ Подняться на вершину горы',
  '🌌 Увидеть северное сияние',
  '🏃 Пробежать марафон',
  '🌱 Вырастить свой огород',
  '🎭 Сыграть в театральной постановке',
  '🤿 Пройти дайвинг-курс',
  '🌸 Встретить рассвет на вершине горы',
  '💃 Выучить профессиональный танец',
  '🎨 Устроить свою выставку',
  '🏠 Обустроить дом мечты',
  '🚂 Путешествие на поезде через всю страну',
  '🌍 Волонтёрство за рубежом',
  '🎓 Получить мечтаемое образование',
  '🍳 Освоить сложное блюдо кухни мира',
]

export default function BucketList() {
  const data = useStore()
  const [text, setText] = useState('')
  const [category, setCategory] = useState('travel')
  const [deadline, setDeadline] = useState('')
  const [filter, setFilter] = useState('all') // all / active / done
  const [catFilter, setCatFilter] = useState('all')
  const [showInspire, setShowInspire] = useState(false)
  const [inspired, setInspired] = useState(() => Math.floor(Math.random() * INSPIRATIONS.length))
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({ text: '', category: 'travel', deadline: '' })

  const bucketList = data.bucketList || []

  const startEdit = (item) => {
    setEditId(item.id)
    setEditForm({ text: item.text, category: item.category, deadline: item.deadline || '' })
  }
  const cancelEdit = () => setEditId(null)
  const saveEdit = () => {
    if (!editForm.text.trim()) return
    update({ bucketList: bucketList.map(i => i.id === editId ? { ...i, text: editForm.text.trim(), category: editForm.category, deadline: editForm.deadline || null } : i) })
    setEditId(null)
  }

  const add = (titleOverride) => {
    const title = (titleOverride || text).trim()
    if (!title) return
    const item = { id: Date.now(), text: title, category, deadline: deadline || null, done: false, createdAt: new Date().toISOString() }
    update({ bucketList: [...bucketList, item], xp: (data.xp || 0) + 5 })
    setText('')
    setDeadline('')
  }

  const toggle = (id) => {
    update({
      bucketList: bucketList.map(i => i.id === id ? { ...i, done: !i.done, completedAt: !i.done ? new Date().toISOString() : null } : i)
    })
  }

  const remove = (id) => update({ bucketList: bucketList.filter(i => i.id !== id) })

  const filtered = bucketList.filter(i => {
    if (filter === 'active' && i.done) return false
    if (filter === 'done' && !i.done) return false
    if (catFilter !== 'all' && i.category !== catFilter) return false
    return true
  }).sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  const total = bucketList.length
  const done = bucketList.filter(i => i.done).length
  const pct = total > 0 ? Math.round(done / total * 100) : 0

  // Group by category for summary
  const catCounts = {}
  bucketList.forEach(i => { catCounts[i.category] = (catCounts[i.category] || 0) + 1 })

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        kicker={`${done}/${total} мечт исполнено`}
        title="Список желаний" emoji="🎯" subtitle="твой список на жизнь"
        action={(
          <div className="text-right">
            <p className="text-violet-400 font-bold text-2xl font-display">{pct}%</p>
            <p className="text-white/30 text-xs">выполнено</p>
          </div>
        )}
      />

      {/* Progress ring */}
      {total > 0 && (
        <div className="glass rounded-2xl p-4 mb-5 flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
              <circle cx="32" cy="32" r="26" fill="none"
                stroke="url(#bucketGrad)" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 26}
                strokeDashoffset={2 * Math.PI * 26 * (1 - pct / 100)}
                className="transition-all duration-1000" />
              <defs>
                <linearGradient id="bucketGrad">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            <p className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">{pct}%</p>
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(catCounts).slice(0, 6).map(([key, count]) => {
                const cat = CATEGORIES.find(c => c.key === key)
                return cat ? (
                  <span key={key} className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: cat.bg, color: cat.color.replace('text-', '') }}>
                    {cat.emoji} {count}
                  </span>
                ) : null
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add form */}
      <div className="glass rounded-2xl p-5 mb-5" style={{ border: '1px solid rgba(139,92,246,0.25)' }}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-white/40 text-xs uppercase tracking-wider">Новое желание</p>
          <button onClick={() => setShowInspire(v => !v)}
            className="flex items-center gap-1 text-violet-400 text-xs hover:text-violet-300 transition-colors">
            <Sparkles size={12} /> Вдохновение
          </button>
        </div>

        {showInspire && (
          <div className="glass rounded-xl p-3 mb-3 animate-scale-in">
            <p className="text-white/55 text-sm mb-2">{INSPIRATIONS[inspired]}</p>
            <div className="flex gap-2">
              <button onClick={() => { setText(INSPIRATIONS[inspired].replace(/^[^\w]*/, '')); setShowInspire(false) }}
                className="flex-1 py-1.5 bg-violet-500/25 text-violet-300 rounded-lg text-xs hover:bg-violet-500/40 transition-colors">
                Добавить это!
              </button>
              <button onClick={() => setInspired(i => (i + 1) % INSPIRATIONS.length)}
                className="px-3 py-1.5 glass text-white/40 rounded-lg text-xs hover:text-white/70">
                Другое
              </button>
            </div>
          </div>
        )}

        <input value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Чего ты хочешь достичь / попробовать / увидеть?"
          className="w-full bg-white/6 border border-white/10 focus:border-violet-400/40 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-3 transition-colors" />

        <div className="flex gap-2 flex-wrap mb-3">
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setCategory(c.key)}
              className={`px-2.5 py-1 rounded-full text-xs transition-all flex items-center gap-1 ${
                category === c.key ? 'text-white ring-1' : 'glass text-white/35 hover:text-white/65'
              }`}
              style={category === c.key ? { background: c.bg, borderColor: c.color.replace('text-', '').replace('-400', '') } : {}}>
              {c.emoji} {c.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
            placeholder="Дедлайн (необязательно)"
            className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          <button onClick={() => add()} disabled={!text.trim()}
            className="px-5 py-2 rounded-xl text-white text-sm font-medium disabled:opacity-40 transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}>
            <Plus size={16} className="inline" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {[
          { key: 'all', label: 'Все' },
          { key: 'active', label: '🎯 Активные' },
          { key: 'done', label: '✅ Выполнено' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
              filter === f.key ? 'bg-violet-500/25 text-violet-300 ring-1 ring-violet-400/40' : 'glass text-white/40 hover:text-white/70'
            }`}>
            {f.label}
          </button>
        ))}
        <div className="w-px bg-white/10 mx-1" />
        {[{ key: 'all', label: 'Все категории' }, ...CATEGORIES].map(c => (
          <button key={c.key} onClick={() => setCatFilter(c.key)}
            className={`px-2.5 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all ${
              catFilter === c.key ? 'bg-white/15 text-white' : 'glass text-white/30 hover:text-white/60'
            }`}>
            {'emoji' in c ? `${c.emoji} ` : ''}{c.label}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-5xl mb-3 animate-float">🌟</div>
          <p className="text-white/50 font-medium">Мечтай смело!</p>
          <p className="text-white/25 text-sm mt-1">Добавь первое желание в свой список</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item, idx) => {
            const cat = CATEGORIES.find(c => c.key === item.category) || CATEGORIES[0]
            return (
              <div key={item.id}
                className={`glass rounded-2xl p-4 animate-fade-up group transition-all hover:scale-[1.01] ${item.done ? 'opacity-60' : ''}`}
                style={{ animationDelay: `${idx * 0.03}s`, border: item.done ? '1px solid rgba(34,197,94,0.2)' : '1px solid rgba(255,255,255,0.07)' }}>
                {editId === item.id ? (
                  <div className="space-y-3">
                    <input value={editForm.text} onChange={e => setEditForm(f => ({ ...f, text: e.target.value }))} autoFocus
                      className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white" />
                    <div className="flex gap-2 flex-wrap">
                      {CATEGORIES.map(c => (
                        <button key={c.key} onClick={() => setEditForm(f => ({ ...f, category: c.key }))}
                          className={`px-2.5 py-1 rounded-full text-xs transition-all flex items-center gap-1 ${editForm.category === c.key ? 'text-white ring-1' : 'glass text-white/35 hover:text-white/65'}`}
                          style={editForm.category === c.key ? { background: c.bg } : {}}>
                          {c.emoji} {c.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input type="date" value={editForm.deadline} onChange={e => setEditForm(f => ({ ...f, deadline: e.target.value }))}
                        className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
                      <button onClick={saveEdit} className="px-4 py-2 rounded-xl text-white text-sm font-medium flex items-center gap-1" style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}><Check size={15} /></button>
                      <button onClick={cancelEdit} className="px-4 py-2 rounded-xl glass text-white/60 text-sm flex items-center gap-1"><X size={15} /></button>
                    </div>
                  </div>
                ) : (
                <div className="flex items-start gap-3">
                  {/* Check button */}
                  <button onClick={() => toggle(item.id)}
                    className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all hover:scale-110 ${
                      item.done
                        ? 'border-green-400 bg-green-400/20'
                        : 'border-white/20 hover:border-violet-400'
                    }`}>
                    {item.done && <Check size={13} className="text-green-400" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 mb-1">
                      <span className="text-lg shrink-0">{cat.emoji}</span>
                      <p className={`text-sm leading-snug ${item.done ? 'line-through text-white/35' : 'text-white/80'}`}>
                        {item.text}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: cat.bg }}>
                        <span className={cat.color}>{cat.label}</span>
                      </span>
                      {item.deadline && (
                        <span className="text-white/30 text-xs flex items-center gap-1">
                          📅 {format(new Date(item.deadline + 'T00:00'), 'd MMM yyyy', { locale: ru })}
                        </span>
                      )}
                      {item.done && item.completedAt && (
                        <span className="text-green-400/60 text-xs">
                          ✅ {format(new Date(item.completedAt), 'd MMM yyyy', { locale: ru })}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5">
                    <button onClick={() => startEdit(item)} className="text-white/10 hover:text-purple-400 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => remove(item.id)} className="text-white/10 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
