import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Heart, Plus, Trash2, Calendar, Star, MessageCircle, Sparkles, Pencil, Check, X } from 'lucide-react'

const LOVE_LANGUAGES = [
  { key: 'words', emoji: '💬', label: 'Слова признания', desc: 'Комплименты, "я тебя люблю", поддержка словами' },
  { key: 'time', emoji: '⏰', label: 'Качественное время', desc: 'Совместные занятия, полное внимание' },
  { key: 'gifts', emoji: '🎁', label: 'Подарки', desc: 'Символические знаки внимания и заботы' },
  { key: 'acts', emoji: '🙏', label: 'Помощь и забота', desc: 'Действия, облегчающие жизнь партнёра' },
  { key: 'touch', emoji: '🤗', label: 'Физический контакт', desc: 'Объятия, прикосновения, близость' },
]

const DATE_IDEAS = [
  { emoji: '🎬', idea: 'Домашнее кино с попкорном' },
  { emoji: '🌙', idea: 'Прогулка при луне' },
  { emoji: '🍳', idea: 'Готовить новое блюдо вместе' },
  { emoji: '🎨', idea: 'Рисовать вместе (даже плохо)' },
  { emoji: '🎲', idea: 'Настольные игры дома' },
  { emoji: '🌅', idea: 'Встретить рассвет вместе' },
  { emoji: '💌', idea: 'Написать письма друг другу' },
  { emoji: '🌿', idea: 'Пикник в парке' },
  { emoji: '🎡', idea: 'Парк развлечений' },
  { emoji: '🍷', idea: 'Романтический ужин дома' },
  { emoji: '🚂', idea: 'Спонтанная поездка в город' },
  { emoji: '🎤', idea: 'Вечер в караоке' },
]

const CONFLICT_STYLES = [
  { key: 'talk', emoji: '💬', label: 'Говорю сразу', color: 'text-green-400' },
  { key: 'wait', emoji: '⏳', label: 'Нужно время', color: 'text-blue-400' },
  { key: 'avoid', emoji: '🙈', label: 'Избегаю', color: 'text-yellow-400' },
  { key: 'burst', emoji: '💥', label: 'Срываюсь', color: 'text-red-400' },
]

const HEALTH_QUESTIONS = [
  { key: 'trust', q: 'Уровень доверия' },
  { key: 'comm', q: 'Качество общения' },
  { key: 'intimacy', q: 'Близость и тепло' },
  { key: 'respect', q: 'Уважение' },
  { key: 'growth', q: 'Развитие вместе' },
]

export default function Love() {
  const data = useStore()
  const [tab, setTab] = useState('health')
  const [showDateIdea, setShowDateIdea] = useState(null)
  const [myLang, setMyLang] = useState(data.myLoveLang || null)
  const [partnerLang, setPartnerLang] = useState(data.partnerLoveLang || null)
  const [conflictStyle, setConflictStyle] = useState(data.conflictStyle || null)
  const [note, setNote] = useState('')
  const [noteType, setNoteType] = useState('win')
  const [healthScores, setHealthScores] = useState(data.relationshipHealth || {})
  const [anniversary, setAnniversary] = useState(data.anniversary || '')
  const [partnerName, setPartnerName] = useState(data.partnerName || '')

  const relNotes = data.relNotes || []

  const saveProfile = () => {
    update({ myLoveLang: myLang, partnerLoveLang: partnerLang, conflictStyle, anniversary, partnerName, relationshipHealth: healthScores })
  }

  const addNote = () => {
    if (!note.trim()) return
    const n = { id: Date.now(), text: note.trim(), type: noteType, date: new Date().toISOString() }
    update({ relNotes: [...relNotes, n] })
    setNote('')
  }

  const removeNote = (id) => update({ relNotes: relNotes.filter(n => n.id !== id) })

  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const [editType, setEditType] = useState('win')
  const startEditNote = (n) => { setEditId(n.id); setEditText(n.text); setEditType(n.type) }
  const saveNote = () => {
    if (!editText.trim()) return
    update({ relNotes: relNotes.map(n => n.id === editId ? { ...n, text: editText.trim(), type: editType } : n) })
    setEditId(null)
  }

  const healthAvg = Object.values(healthScores).length > 0
    ? (Object.values(healthScores).reduce((s, v) => s + v, 0) / HEALTH_QUESTIONS.length).toFixed(1)
    : null

  const daysUntil = anniversary ? (() => {
    const today = new Date()
    const ann = new Date(anniversary)
    ann.setFullYear(today.getFullYear())
    if (ann < today) ann.setFullYear(today.getFullYear() + 1)
    return Math.ceil((ann - today) / (1000 * 60 * 60 * 24))
  })() : null

  const randomDateIdea = () => {
    setShowDateIdea(DATE_IDEAS[Math.floor(Math.random() * DATE_IDEAS.length)])
  }

  const TABS = [
    { id: 'health', label: '❤️ Здоровье' },
    { id: 'langs', label: '💬 Языки любви' },
    { id: 'dates', label: '🌹 Свидания' },
    { id: 'notes', label: '📔 Дневник' },
  ]

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <PageHeader title="Любовь" emoji="💜" subtitle={partnerName ? `с ${partnerName}` : 'твой приоритет'} />
        {healthAvg && (
          <div className="text-center glass rounded-2xl px-4 py-2">
            <p className="text-rose-400 font-bold text-xl">{healthAvg}</p>
            <p className="text-white/30 text-xs">здоровье</p>
          </div>
        )}
      </div>

      {/* Anniversary banner */}
      {daysUntil !== null && (
        <div className="glass rounded-2xl p-4 mb-5 flex items-center gap-4"
          style={{ background: 'linear-gradient(135deg, rgba(244,63,94,0.12), rgba(236,72,153,0.08))' }}>
          <div className="text-3xl animate-float">💍</div>
          <div>
            <p className="text-white font-semibold">Годовщина через {daysUntil} дней</p>
            <p className="text-white/35 text-xs">{format(new Date(anniversary + 'T00:00'), 'd MMMM', { locale: ru })} — самый особый день!</p>
          </div>
        </div>
      )}

      {/* Partner name + anniversary */}
      <div className="glass rounded-2xl p-4 mb-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-white/40 text-xs mb-1 block">Имя партнёра 💑</label>
            <input value={partnerName} onChange={e => setPartnerName(e.target.value)} onBlur={saveProfile}
              placeholder="Имя любимого человека..."
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/25" />
          </div>
          <div>
            <label className="text-white/40 text-xs mb-1 block">Годовщина / начало отношений</label>
            <input type="date" value={anniversary} onChange={e => { setAnniversary(e.target.value); saveProfile() }}
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
              tab === t.id ? 'bg-rose-500/25 text-rose-300 ring-1 ring-rose-400/40' : 'glass text-white/40 hover:text-white/70'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Health check */}
      {tab === 'health' && (
        <div className="space-y-3 animate-fade-in">
          <p className="text-white/35 text-xs mb-3">Оцени каждый аспект отношений от 1 до 10 — честно с собой</p>
          {HEALTH_QUESTIONS.map((q, idx) => {
            const val = healthScores[q.key] || 5
            const color = val >= 8 ? '#22c55e' : val >= 5 ? '#f97316' : '#f43f5e'
            return (
              <div key={q.key} className="glass rounded-2xl p-4 animate-fade-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-white/70 text-sm font-medium">{q.q}</p>
                  <p className="font-bold" style={{ color }}>{val}/10</p>
                </div>
                <input type="range" min={1} max={10} step={1} value={val}
                  onChange={e => {
                    const next = { ...healthScores, [q.key]: Number(e.target.value) }
                    setHealthScores(next)
                    update({ relationshipHealth: next })
                  }}
                  className="w-full h-2.5 rounded-full"
                  style={{ accentColor: color }} />
                <div className="flex justify-between text-xs text-white/20 mt-1">
                  <span>Нужна работа</span><span>Отлично!</span>
                </div>
              </div>
            )
          })}

          {/* Conflict style */}
          <div className="glass rounded-2xl p-4">
            <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Как я веду себя в конфликте</p>
            <div className="grid grid-cols-2 gap-2">
              {CONFLICT_STYLES.map(s => (
                <button key={s.key} onClick={() => { setConflictStyle(s.key); saveProfile() }}
                  className={`py-3 rounded-xl text-center transition-all hover:scale-105 ${
                    conflictStyle === s.key ? 'bg-white/15 ring-1 ring-white/30' : 'glass hover:bg-white/8'
                  }`}>
                  <div className="text-2xl mb-1">{s.emoji}</div>
                  <p className={`text-xs ${s.color}`}>{s.label}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Love languages */}
      {tab === 'langs' && (
        <div className="animate-fade-in">
          <p className="text-white/35 text-xs mb-4 leading-relaxed">
            Язык любви — это то, как ты выражаешь и хочешь получать любовь. Знание языков любви — ключ к счастливым отношениям.
          </p>
          <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Мой язык любви</p>
          <div className="space-y-2 mb-5">
            {LOVE_LANGUAGES.map(l => (
              <button key={l.key} onClick={() => { setMyLang(l.key); saveProfile() }}
                className={`w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all text-left hover:scale-[1.01] ${
                  myLang === l.key
                    ? 'bg-rose-500/20 ring-1 ring-rose-400/50'
                    : 'glass hover:bg-white/8'
                }`}>
                <span className="text-2xl shrink-0">{l.emoji}</span>
                <div>
                  <p className="text-white font-medium text-sm">{l.label}</p>
                  <p className="text-white/35 text-xs">{l.desc}</p>
                </div>
                {myLang === l.key && <Heart size={16} className="text-rose-400 ml-auto shrink-0" fill="currentColor" />}
              </button>
            ))}
          </div>

          <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Язык любви партнёра — {partnerName || 'партнёра'}</p>
          <div className="space-y-2">
            {LOVE_LANGUAGES.map(l => (
              <button key={l.key} onClick={() => { setPartnerLang(l.key); saveProfile() }}
                className={`w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all text-left hover:scale-[1.01] ${
                  partnerLang === l.key
                    ? 'bg-purple-500/20 ring-1 ring-purple-400/50'
                    : 'glass hover:bg-white/8'
                }`}>
                <span className="text-2xl shrink-0">{l.emoji}</span>
                <div>
                  <p className="text-white font-medium text-sm">{l.label}</p>
                  <p className="text-white/35 text-xs">{l.desc}</p>
                </div>
                {partnerLang === l.key && <Sparkles size={16} className="text-purple-400 ml-auto shrink-0" />}
              </button>
            ))}
          </div>

          {myLang && partnerLang && myLang !== partnerLang && (
            <div className="glass rounded-2xl p-4 mt-4" style={{ background: 'linear-gradient(135deg, rgba(244,63,94,0.1), rgba(139,92,246,0.08))' }}>
              <p className="text-white/60 text-sm leading-relaxed">
                💡 Ты говоришь "{LOVE_LANGUAGES.find(l => l.key === myLang)?.label}", а {partnerName || 'партнёр'} ценит "{LOVE_LANGUAGES.find(l => l.key === partnerLang)?.label}".
                Попробуй чаще выражать любовь через то, что важно им!
              </p>
            </div>
          )}
        </div>
      )}

      {/* Date ideas */}
      {tab === 'dates' && (
        <div className="animate-fade-in">
          <button onClick={randomDateIdea}
            className="w-full py-4 mb-5 rounded-2xl text-white font-semibold text-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #f43f5e, #ec4899, #a855f7)' }}>
            ✨ Идея для свидания!
          </button>

          {showDateIdea && (
            <div className="glass rounded-2xl p-6 mb-5 text-center animate-bounce-in"
              style={{ background: 'linear-gradient(135deg, rgba(244,63,94,0.12), rgba(168,85,247,0.08))' }}>
              <div className="text-5xl mb-3 animate-float">{showDateIdea.emoji}</div>
              <p className="text-white font-bold text-xl">{showDateIdea.idea}</p>
              <button onClick={randomDateIdea} className="mt-4 text-white/40 text-sm hover:text-white/70 flex items-center gap-1 mx-auto">
                Другая идея →
              </button>
            </div>
          )}

          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Все идеи для свиданий</p>
          <div className="grid grid-cols-2 gap-2">
            {DATE_IDEAS.map((d, i) => (
              <div key={i} className="glass rounded-2xl p-3 flex items-center gap-2.5 hover:bg-white/8 transition-colors animate-fade-up"
                style={{ animationDelay: `${i * 0.03}s` }}>
                <span className="text-xl shrink-0">{d.emoji}</span>
                <p className="text-white/65 text-xs leading-snug">{d.idea}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes / diary */}
      {tab === 'notes' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4">
            <div className="flex gap-2 mb-3">
              {[
                { key: 'win', label: '🌟 Момент', desc: 'радости' },
                { key: 'issue', label: '⚡ Важный', desc: 'разговор' },
                { key: 'date', label: '🌹 Свидание', desc: '' },
                { key: 'feeling', label: '💜 Чувство', desc: '' },
              ].map(t => (
                <button key={t.key} onClick={() => setNoteType(t.key)}
                  className={`flex-1 py-2 rounded-xl text-xs transition-all ${noteType === t.key ? 'bg-rose-500/25 text-rose-300 ring-1 ring-rose-400/30' : 'glass text-white/40 hover:text-white/70'}`}>
                  {t.label}
                </button>
              ))}
            </div>
            <textarea value={note} onChange={e => setNote(e.target.value)}
              placeholder="Что важного произошло в ваших отношениях?..."
              rows={3}
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/25 text-sm resize-none mb-3" />
            <button onClick={addNote} disabled={!note.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-[1.02] transition-all">
              Записать
            </button>
          </div>

          <div className="space-y-2.5">
            {relNotes.slice().reverse().map((n, idx) => {
              const icons = { win: '🌟', issue: '⚡', date: '🌹', feeling: '💜' }
              return (
                <div key={n.id} className="glass rounded-2xl p-4 animate-fade-up group"
                  style={{ animationDelay: `${idx * 0.04}s` }}>
                  {editId === n.id ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        {[
                          { key: 'win', label: '🌟 Момент' },
                          { key: 'issue', label: '⚡ Важный' },
                          { key: 'date', label: '🌹 Свидание' },
                          { key: 'feeling', label: '💜 Чувство' },
                        ].map(t => (
                          <button key={t.key} onClick={() => setEditType(t.key)}
                            className={`flex-1 py-1.5 rounded-lg text-xs transition-all ${editType === t.key ? 'bg-rose-500/25 text-rose-300 ring-1 ring-rose-400/30' : 'glass text-white/40 hover:text-white/70'}`}>
                            {t.label}
                          </button>
                        ))}
                      </div>
                      <textarea value={editText} onChange={e => setEditText(e.target.value)} rows={3} autoFocus
                        className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm resize-none" />
                      <div className="flex gap-2">
                        <button onClick={saveNote} className="flex-1 py-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                        <button onClick={() => setEditId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <span className="text-xl shrink-0 mt-0.5">{icons[n.type] || '💜'}</span>
                      <div className="flex-1">
                        <p className="text-white/70 text-sm leading-relaxed">{n.text}</p>
                        <p className="text-white/25 text-xs mt-1">{format(new Date(n.date), 'd MMM yyyy', { locale: ru })}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEditNote(n)} className="text-white/15 hover:text-purple-400 transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => removeNote(n.id)} className="text-white/15 hover:text-red-400 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {relNotes.length === 0 && (
              <div className="glass rounded-2xl p-10 text-center">
                <p className="text-4xl mb-2">💌</p>
                <p className="text-white/40 text-sm">Записывай важные моменты ваших отношений</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
