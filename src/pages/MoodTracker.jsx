import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format, subDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Trash2, Pencil, Check, X } from 'lucide-react'

const MOODS = [
  { emoji: '😄', label: 'Отлично', score: 5, color: '#22c55e', bg: 'bg-green-500/20', border: 'border-green-400/40' },
  { emoji: '😊', label: 'Хорошо', score: 4, color: '#86efac', bg: 'bg-green-400/15', border: 'border-green-300/30' },
  { emoji: '😐', label: 'Нейтрально', score: 3, color: '#fbbf24', bg: 'bg-yellow-500/20', border: 'border-yellow-400/40' },
  { emoji: '😔', label: 'Плохо', score: 2, color: '#f97316', bg: 'bg-orange-500/20', border: 'border-orange-400/40' },
  { emoji: '😢', label: 'Ужасно', score: 1, color: '#ef4444', bg: 'bg-red-500/20', border: 'border-red-400/40' },
]

const TAGS = ['😴 Устала', '💪 Энергия', '😰 Стресс', '💕 Любовь', '🎉 Радость', '🤔 Думаю', '😤 Злость', '🌧️ Грусть', '✨ Вдохновение', '🧘 Спокойствие']

export default function MoodTracker() {
  const data = useStore()
  const moods = data.moods || []
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayMood = moods.find(m => m.date === today)
  const [selected, setSelected] = useState(todayMood?.score || null)
  const [note, setNote] = useState(todayMood?.note || '')
  const [tags, setTags] = useState(todayMood?.tags || [])
  const [saved, setSaved] = useState(false)

  const save = () => {
    if (!selected) return
    const m = moods.find(m => m.date === today)
    const moodEmoji = MOODS.find(m => m.score === selected)?.emoji
    const newEntry = { id: m?.id || Date.now(), date: today, score: selected, emoji: moodEmoji, note, tags }
    const updated = m ? moods.map(x => x.id === m.id ? newEntry : x) : [...moods, newEntry]
    update({ moods: updated })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const remove = (id) => update({ moods: moods.filter(m => m.id !== id) })

  const toggleTag = (tag) => setTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag])

  // Editing past history entries
  const [editId, setEditId] = useState(null)
  const [editScore, setEditScore] = useState(3)
  const [editNote, setEditNote] = useState('')
  const [editTags, setEditTags] = useState([])
  const startEdit = (m) => { setEditId(m.id); setEditScore(m.score); setEditNote(m.note || ''); setEditTags(m.tags || []) }
  const toggleEditTag = (tag) => setEditTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag])
  const saveEdit = () => {
    const emoji = MOODS.find(x => x.score === editScore)?.emoji
    update({ moods: moods.map(m => m.id === editId ? { ...m, score: editScore, emoji, note: editNote, tags: editTags } : m) })
    setEditId(null)
  }

  // Last 30 days calendar
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(new Date(), 29 - i)
    const key = format(d, 'yyyy-MM-dd')
    const m = moods.find(x => x.date === key)
    return { d, key, mood: m }
  })

  const colorMap = { 5: '#22c55e', 4: '#86efac', 3: '#fbbf24', 2: '#f97316', 1: '#ef4444' }

  const avgScore = moods.length ? (moods.slice(-7).reduce((s, m) => s + m.score, 0) / Math.min(moods.length, 7)).toFixed(1) : null
  const avgMood = avgScore ? MOODS.find(m => m.score === Math.round(Number(avgScore))) : null

  return (
    <div className="p-6 animate-fade-up space-y-6">
      <PageHeader kicker={format(new Date(), 'd MMMM yyyy', { locale: ru })} title="Настроение" emoji="💖" subtitle="как ты сегодня" />

      {/* Today entry */}
      <div className="glass-md rounded-2xl p-5">
        <p className="text-white/60 text-sm font-medium mb-4">Как ты себя чувствуешь сегодня?</p>
        <div className="flex gap-3 justify-center mb-5">
          {MOODS.map(m => (
            <button key={m.score} onClick={() => setSelected(m.score)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all ${
                selected === m.score
                  ? `${m.bg} ${m.border} scale-110`
                  : 'border-white/8 hover:bg-white/6'
              }`}>
              <span className="text-3xl">{m.emoji}</span>
              <span className="text-xs text-white/50">{m.label}</span>
            </button>
          ))}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {TAGS.map(tag => (
            <button key={tag} onClick={() => toggleTag(tag)}
              className={`px-3 py-1 rounded-full text-xs transition-all ${
                tags.includes(tag) ? 'bg-purple-500/40 text-purple-200 border border-purple-400/40' : 'glass text-white/40 hover:text-white/70'
              }`}>
              {tag}
            </button>
          ))}
        </div>

        <textarea value={note} onChange={e => setNote(e.target.value)}
          placeholder="Напиши, что произошло, что чувствуешь... 💭"
          rows={3}
          className="w-full bg-white/5 rounded-xl p-3 text-white/80 placeholder-white/25 text-sm resize-none border border-white/8 mb-4"
        />

        <button onClick={save} disabled={!selected}
          className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${
            saved ? 'bg-green-500/80 text-white' :
            selected ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:opacity-90' :
            'bg-white/8 text-white/30 cursor-not-allowed'
          }`}>
          {saved ? '✅ Сохранено!' : '💖 Сохранить настроение'}
        </button>
      </div>

      {/* 7-day average */}
      {avgMood && (
        <div className={`glass-md rounded-2xl p-4 flex items-center gap-4 border ${avgMood.border}`}>
          <span className="text-4xl">{avgMood.emoji}</span>
          <div>
            <p className="text-white font-semibold">Среднее за 7 дней: {avgScore}/5</p>
            <p className="text-white/40 text-sm">{avgMood.label}</p>
          </div>
        </div>
      )}

      {/* Calendar heatmap */}
      <div className="glass-md rounded-2xl p-5">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-3">30 дней настроения</p>
        <div className="grid grid-cols-10 gap-1.5">
          {last30.map(({ key, mood, d }) => (
            <div key={key} className="aspect-square rounded-lg flex items-center justify-center text-sm"
              style={{
                background: mood ? `${colorMap[mood.score]}25` : 'rgba(255,255,255,0.05)',
                border: mood ? `1px solid ${colorMap[mood.score]}50` : '1px solid transparent',
              }}
              title={mood ? `${format(d, 'd MMM', { locale: ru })}: ${mood.emoji} ${mood.note || ''}` : format(d, 'd MMM', { locale: ru })}>
              {mood ? mood.emoji : <span className="text-white/15 text-xs">{format(d, 'd')}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      {moods.length > 0 && (
        <div className="glass-md rounded-2xl p-5">
          <p className="text-white/50 text-xs uppercase tracking-wider mb-3">История</p>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {[...moods].reverse().map(m => {
              const mDef = MOODS.find(x => x.score === m.score)
              return (
                <div key={m.id} className={`p-3 rounded-xl border ${mDef?.border || 'border-white/8'} ${mDef?.bg || ''} group`}>
                  {editId === m.id ? (
                    <div className="space-y-3">
                      <div className="flex gap-2 justify-center">
                        {MOODS.map(mo => (
                          <button key={mo.score} onClick={() => setEditScore(mo.score)}
                            className={`text-2xl p-1.5 rounded-xl transition-all ${editScore === mo.score ? `${mo.bg} scale-110 ring-1 ${mo.border}` : 'hover:bg-white/6'}`}>
                            {mo.emoji}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {TAGS.map(tag => (
                          <button key={tag} onClick={() => toggleEditTag(tag)}
                            className={`px-2.5 py-1 rounded-full text-xs transition-all ${editTags.includes(tag) ? 'bg-purple-500/40 text-purple-200 border border-purple-400/40' : 'glass text-white/40 hover:text-white/70'}`}>
                            {tag}
                          </button>
                        ))}
                      </div>
                      <textarea value={editNote} onChange={e => setEditNote(e.target.value)} rows={2}
                        className="w-full bg-white/5 rounded-xl p-2.5 text-white/80 text-sm resize-none border border-white/8" />
                      <div className="flex gap-2">
                        <button onClick={saveEdit} className="flex-1 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                        <button onClick={() => setEditId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <span className="text-2xl shrink-0">{m.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white/60 text-sm font-medium">{mDef?.label}</span>
                          <span className="text-white/25 text-xs">{m.date}</span>
                        </div>
                        {m.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-1">
                            {m.tags.map(t => <span key={t} className="text-xs text-white/40 bg-white/8 px-2 py-0.5 rounded-full">{t}</span>)}
                          </div>
                        )}
                        {m.note && <p className="text-white/50 text-xs">{m.note}</p>}
                      </div>
                      <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={() => startEdit(m)} className="text-white/20 hover:text-purple-400 transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => remove(m.id)} className="text-white/20 hover:text-red-400 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
