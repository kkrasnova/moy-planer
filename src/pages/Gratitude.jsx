import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format, subDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Heart, Plus, Trash2, Sparkles, RefreshCw, Calendar, Pencil, Check, X } from 'lucide-react'

const PROMPTS = [
  'За что ты благодарна сегодня?',
  'Кто сделал твой день лучше?',
  'Какой маленький момент тебя порадовал?',
  'Что тебе даётся легко и за что стоит быть благодарной?',
  'Какая возможность появилась в твоей жизни?',
  'За какой урок ты благодарна, даже если он был трудным?',
  'Что в твоём теле работает хорошо и за что ты ему признательна?',
  'Кому ты давно не говорила "спасибо"?',
  'Какая мелочь делает твою жизнь удобнее?',
  'За что ты благодарна своему прошлому "я"?',
]

const CATEGORIES = [
  { key: 'people', emoji: '👥', label: 'Люди' },
  { key: 'moments', emoji: '✨', label: 'Моменты' },
  { key: 'health', emoji: '💪', label: 'Здоровье' },
  { key: 'growth', emoji: '🌱', label: 'Рост' },
  { key: 'things', emoji: '🏠', label: 'Вещи' },
  { key: 'self', emoji: '💜', label: 'Себя' },
]

const AFFIRMATION_END = [
  'Моя жизнь полна поводов для радости.',
  'Я замечаю красоту в малом.',
  'Благодарность притягивает ещё больше хорошего.',
  'Я богата тем, что имею прямо сейчас.',
]

export default function Gratitude() {
  const data = useStore()
  const [text, setText] = useState('')
  const [category, setCategory] = useState('moments')
  const [promptIdx, setPromptIdx] = useState(() => Math.floor(Math.random() * PROMPTS.length))
  const [viewDate, setViewDate] = useState(null)
  const [streak, setStreak] = useState(0)
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const [editCat, setEditCat] = useState('moments')

  const gratitude = data.gratitude || []
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayEntries = gratitude.filter(g => g.date === today)
  const affirmation = AFFIRMATION_END[new Date().getDate() % AFFIRMATION_END.length]

  // Calculate streak
  const calcStreak = () => {
    let s = 0; let d = new Date()
    while (true) {
      const k = format(d, 'yyyy-MM-dd')
      if (gratitude.some(g => g.date === k)) { s++; d = new Date(d.getTime() - 86400000) } else break
    }
    return s
  }
  const currentStreak = calcStreak()

  const add = () => {
    if (!text.trim()) return
    const entry = { id: Date.now(), text: text.trim(), category, date: today }
    update({ gratitude: [...gratitude, entry], xp: (data.xp || 0) + 8 })
    setText('')
    setPromptIdx(i => (i + 1) % PROMPTS.length)
  }

  const remove = (id) => update({ gratitude: gratitude.filter(g => g.id !== id) })

  const startEdit = (entry) => { setEditId(entry.id); setEditText(entry.text); setEditCat(entry.category) }
  const cancelEdit = () => { setEditId(null); setEditText('') }
  const saveEdit = () => {
    if (!editText.trim()) return
    update({ gratitude: gratitude.map(g => g.id === editId ? { ...g, text: editText.trim(), category: editCat } : g) })
    cancelEdit()
  }

  // Group by date
  const grouped = {}
  gratitude.forEach(g => {
    if (!grouped[g.date]) grouped[g.date] = []
    grouped[g.date].push(g)
  })
  const dates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

  // 30-day heatmap
  const heatmap = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(new Date(), 29 - i)
    const k = format(d, 'yyyy-MM-dd')
    return { date: k, count: grouped[k]?.length || 0, d }
  })
  const maxCount = Math.max(1, ...heatmap.map(h => h.count))

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <PageHeader
          kicker={`${gratitude.length} записей · ${currentStreak} дней подряд`}
          title="Благодарность" emoji="🙏" subtitle="что радует прямо сейчас" />
        {todayEntries.length >= 3 && (
          <div className="glass rounded-xl px-3 py-1.5 text-center" style={{ background: 'rgba(239,68,68,0.1)' }}>
            <p className="text-red-300 text-xs font-medium">💜 {todayEntries.length} сегодня</p>
          </div>
        )}
      </div>

      {/* Quote banner */}
      <div className="glass rounded-2xl p-4 mb-5 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.1), rgba(236,72,153,0.07))' }}>
        <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/8 rounded-full blur-2xl" />
        <p className="text-white/50 text-xs uppercase tracking-wider mb-2">Напоминание</p>
        <p className="text-white/75 text-sm italic leading-relaxed">"{affirmation}"</p>
      </div>

      {/* Prompt + Add */}
      <div className="glass rounded-2xl p-5 mb-5 neon-border-pink">
        <div className="flex items-start justify-between mb-3">
          <p className="text-white/65 text-sm font-medium leading-relaxed flex-1 mr-3">
            💬 {PROMPTS[promptIdx]}
          </p>
          <button onClick={() => setPromptIdx(i => (i + 1) % PROMPTS.length)}
            className="text-white/25 hover:text-white/60 transition-colors shrink-0 mt-0.5">
            <RefreshCw size={14} />
          </button>
        </div>

        <div className="flex gap-2 flex-wrap mb-3">
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setCategory(c.key)}
              className={`px-3 py-1.5 rounded-full text-xs transition-all flex items-center gap-1 ${
                category === c.key ? 'bg-red-500/25 text-red-300 ring-1 ring-red-400/30' : 'glass text-white/40 hover:text-white/70'
              }`}>
              {c.emoji} {c.label}
            </button>
          ))}
        </div>

        <textarea value={text} onChange={e => setText(e.target.value)}
          placeholder="Я благодарна за..."
          rows={3}
          onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) add() }}
          className="w-full bg-white/6 border border-white/10 focus:border-red-400/40 rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm resize-none transition-colors mb-3" />

        <button onClick={add} disabled={!text.trim()}
          className="w-full py-2.5 rounded-xl text-white text-sm font-medium transition-all hover:scale-[1.02] disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg, #f43f5e, #ec4899)' }}>
          <Heart size={14} className="inline mr-2" fill="currentColor" />
          Записать (+8 XP)
        </button>
      </div>

      {/* Heatmap */}
      {gratitude.length > 0 && (
        <div className="glass rounded-2xl p-4 mb-5">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">30 дней благодарности</p>
          <div className="flex gap-1.5 flex-wrap">
            {heatmap.map(({ date, count, d }) => {
              const opacity = count === 0 ? 0.05 : 0.2 + (count / maxCount) * 0.75
              return (
                <div key={date} title={`${format(d, 'd MMM', { locale: ru })} — ${count} записей`}
                  className="w-7 h-7 rounded-lg cursor-default transition-all hover:scale-110"
                  style={{ background: `rgba(244,63,94,${opacity})`, border: count > 0 ? '1px solid rgba(244,63,94,0.3)' : '1px solid rgba(255,255,255,0.05)' }} />
              )
            })}
          </div>
        </div>
      )}

      {/* Entries grouped by date */}
      <div className="space-y-4">
        {dates.slice(0, 14).map(date => {
          const entries = grouped[date]
          const isToday = date === today
          return (
            <div key={date} className="animate-fade-up">
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={13} className="text-white/25" />
                <p className={`text-xs font-medium ${isToday ? 'text-red-400' : 'text-white/35'}`}>
                  {isToday ? '✨ Сегодня' : format(new Date(date + 'T00:00'), 'd MMMM yyyy', { locale: ru })}
                </p>
                <div className="flex-1 h-px bg-white/6" />
                <span className="text-white/20 text-xs">{entries.length}</span>
              </div>
              <div className="space-y-2">
                {entries.map(entry => {
                  const cat = CATEGORIES.find(c => c.key === entry.category)
                  return (
                    <div key={entry.id} className="glass rounded-xl px-4 py-3 group">
                      {editId === entry.id ? (
                        <div className="space-y-3">
                          <textarea value={editText} onChange={e => setEditText(e.target.value)} rows={2} autoFocus
                            className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm resize-none" />
                          <div className="flex gap-1.5 flex-wrap">
                            {CATEGORIES.map(c => (
                              <button key={c.key} onClick={() => setEditCat(c.key)}
                                className={`px-2.5 py-1 rounded-full text-xs transition-all ${editCat === c.key ? 'bg-red-500/25 text-red-300 ring-1 ring-red-400/30' : 'glass text-white/40 hover:text-white/70'}`}>
                                {c.emoji} {c.label}
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <button onClick={saveEdit} className="flex-1 bg-red-500/80 text-white py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                            <button onClick={cancelEdit} className="flex-1 glass text-white/60 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <span className="text-lg shrink-0 mt-0.5">{cat?.emoji || '💜'}</span>
                          <p className="text-white/70 text-sm leading-relaxed flex-1">{entry.text}</p>
                          <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => startEdit(entry)} className="text-white/10 hover:text-purple-400 transition-colors">
                              <Pencil size={12} />
                            </button>
                            <button onClick={() => remove(entry.id)} className="text-white/10 hover:text-red-400 transition-colors">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}

        {gratitude.length === 0 && (
          <div className="glass rounded-2xl p-12 text-center">
            <div className="text-5xl mb-3 animate-float">🙏</div>
            <p className="text-white/50 font-medium">Начни практику благодарности</p>
            <p className="text-white/25 text-sm mt-1">Даже 1 запись в день меняет взгляд на жизнь</p>
          </div>
        )}
      </div>
    </div>
  )
}
