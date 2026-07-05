import { useState, useEffect, useRef } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format, differenceInDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import { GraduationCap, Plus, Trash2, Play, Pause, RotateCcw, BookOpen, Clock, Target, Zap, Pencil, Check, X } from 'lucide-react'

const SUBJECT_COLORS = [
  { bg: 'bg-purple-500/20', text: 'text-purple-300', ring: 'ring-purple-400/40', hex: '#8b5cf6' },
  { bg: 'bg-blue-500/20', text: 'text-blue-300', ring: 'ring-blue-400/40', hex: '#3b82f6' },
  { bg: 'bg-green-500/20', text: 'text-green-300', ring: 'ring-green-400/40', hex: '#22c55e' },
  { bg: 'bg-rose-500/20', text: 'text-rose-300', ring: 'ring-rose-400/40', hex: '#f43f5e' },
  { bg: 'bg-yellow-500/20', text: 'text-yellow-300', ring: 'ring-yellow-400/40', hex: '#eab308' },
  { bg: 'bg-cyan-500/20', text: 'text-cyan-300', ring: 'ring-cyan-400/40', hex: '#06b6d4' },
]

export default function Study() {
  const data = useStore()
  const [tab, setTab] = useState('subjects')
  const [subjName, setSubjName] = useState('')
  const [subjEmoji, setSubjEmoji] = useState('📚')
  const [subjColor, setSubjColor] = useState(0)
  const [examDate, setExamDate] = useState('')
  const [activeSubj, setActiveSubj] = useState(null)
  const [timer, setTimer] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [sessionMinutes, setSessionMinutes] = useState(25)
  const [noteText, setNoteText] = useState('')
  const [noteSubj, setNoteSubj] = useState('')
  const [cardFront, setCardFront] = useState('')
  const [cardBack, setCardBack] = useState('')
  const [currentCard, setCurrentCard] = useState(0)
  const [showBack, setShowBack] = useState(false)
  const intervalRef = useRef(null)

  const subjects = data.studySubjects || []
  const sessions = data.studySessions || []
  const studyNotes = data.studyNotes || []
  const flashcards = data.flashcards || []

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            if (activeSubj) {
              update({
                studySessions: [...sessions, {
                  id: Date.now(), subjectId: activeSubj, duration: sessionMinutes,
                  date: new Date().toISOString()
                }],
                xp: (data.xp || 0) + 12
              })
            }
            return sessionMinutes * 60
          }
          return t - 1
        })
      }, 1000)
    } else clearInterval(intervalRef.current)
    return () => clearInterval(intervalRef.current)
  }, [running])

  const addSubject = () => {
    if (!subjName.trim()) return
    const s = {
      id: Date.now(), name: subjName.trim(), emoji: subjEmoji,
      colorIdx: subjColor, examDate: examDate || null,
      createdAt: new Date().toISOString()
    }
    update({ studySubjects: [...subjects, s] })
    setSubjName(''); setExamDate('')
  }

  const addNote = () => {
    if (!noteText.trim()) return
    update({ studyNotes: [...studyNotes, { id: Date.now(), text: noteText.trim(), subject: noteSubj, date: new Date().toISOString() }] })
    setNoteText('')
  }

  const addCard = () => {
    if (!cardFront.trim() || !cardBack.trim()) return
    update({ flashcards: [...flashcards, { id: Date.now(), front: cardFront.trim(), back: cardBack.trim(), subject: noteSubj, correct: 0, attempts: 0, date: new Date().toISOString() }] })
    setCardFront(''); setCardBack('')
  }

  const markCard = (correct) => {
    const card = flashcards[currentCard % flashcards.length]
    if (!card) return
    update({ flashcards: flashcards.map(c => c.id === card.id ? { ...c, attempts: c.attempts + 1, correct: c.correct + (correct ? 1 : 0) } : c) })
    setShowBack(false)
    setCurrentCard(i => i + 1)
  }

  const [editSubjId, setEditSubjId] = useState(null)
  const [editSubj, setEditSubj] = useState({ name: '', emoji: '📚', colorIdx: 0, examDate: '' })
  const startEditSubj = (s) => { setEditSubjId(s.id); setEditSubj({ name: s.name, emoji: s.emoji, colorIdx: s.colorIdx || 0, examDate: s.examDate || '' }) }
  const saveSubj = () => {
    if (!editSubj.name.trim()) return
    update({ studySubjects: subjects.map(s => s.id === editSubjId ? { ...s, name: editSubj.name.trim(), emoji: editSubj.emoji, colorIdx: editSubj.colorIdx, examDate: editSubj.examDate || null } : s) })
    setEditSubjId(null)
  }

  const [editNoteId, setEditNoteId] = useState(null)
  const [editNoteText, setEditNoteText] = useState('')
  const [editNoteSubj, setEditNoteSubj] = useState('')
  const startEditNote = (n) => { setEditNoteId(n.id); setEditNoteText(n.text); setEditNoteSubj(n.subject || '') }
  const saveNote = () => {
    if (!editNoteText.trim()) return
    update({ studyNotes: studyNotes.map(n => n.id === editNoteId ? { ...n, text: editNoteText.trim(), subject: editNoteSubj } : n) })
    setEditNoteId(null)
  }

  const [editCardId, setEditCardId] = useState(null)
  const [editCard, setEditCard] = useState({ front: '', back: '' })
  const startEditCard = (c) => { setEditCardId(c.id); setEditCard({ front: c.front, back: c.back }) }
  const saveCard = () => {
    if (!editCard.front.trim() || !editCard.back.trim()) return
    update({ flashcards: flashcards.map(c => c.id === editCardId ? { ...c, front: editCard.front.trim(), back: editCard.back.trim() } : c) })
    setEditCardId(null)
  }
  const removeCard = (id) => update({ flashcards: flashcards.filter(c => c.id !== id) })

  const totalMinutes = sessions.reduce((s, x) => s + x.duration, 0)
  const todayKey = format(new Date(), 'yyyy-MM-dd')
  const todayMinutes = sessions.filter(s => s.date?.startsWith(todayKey)).reduce((s, x) => s + x.duration, 0)

  const min = Math.floor(timer / 60).toString().padStart(2, '0')
  const sec = (timer % 60).toString().padStart(2, '0')

  const TABS = [
    { id: 'subjects', label: '📚 Предметы' },
    { id: 'timer', label: '⏱ Таймер' },
    { id: 'notes', label: '📝 Заметки' },
    { id: 'cards', label: '🃏 Карточки' },
  ]

  const EMOJIS = ['📚', '🔬', '📐', '🎨', '🎵', '🌍', '💻', '🧪', '📜', '🔤', '🏛️', '⚡']

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Учёба" emoji="🎓" subtitle="трекинг знаний и прогресса" />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="glass rounded-2xl p-4 text-center">
          <BookOpen size={16} className="text-cyan-400 mx-auto mb-1" />
          <p className="text-white font-bold text-xl">{subjects.length}</p>
          <p className="text-white/35 text-xs">Предметов</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Clock size={16} className="text-purple-400 mx-auto mb-1" />
          <p className="text-white font-bold text-xl">{totalMinutes}м</p>
          <p className="text-white/35 text-xs">Всего</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Zap size={16} className="text-yellow-400 mx-auto mb-1" />
          <p className="text-white font-bold text-xl">{todayMinutes}м</p>
          <p className="text-white/35 text-xs">Сегодня</p>
        </div>
      </div>

      {/* Exam countdowns */}
      {subjects.filter(s => s.examDate).length > 0 && (
        <div className="glass rounded-2xl p-4 mb-5">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Обратный отсчёт до экзаменов</p>
          <div className="space-y-2">
            {subjects.filter(s => s.examDate).map(s => {
              const days = differenceInDays(new Date(s.examDate + 'T00:00'), new Date())
              const color = days <= 3 ? 'text-red-400' : days <= 7 ? 'text-yellow-400' : 'text-green-400'
              return (
                <div key={s.id} className="flex items-center justify-between py-1">
                  <span className="text-white/65 text-sm">{s.emoji} {s.name}</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${color}`}>{days > 0 ? `${days} дней` : '🚨 Сегодня!'}</span>
                    <span className="text-white/25 text-xs">{format(new Date(s.examDate + 'T00:00'), 'd MMM', { locale: ru })}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
              tab === t.id ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40' : 'glass text-white/40 hover:text-white/70'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Subjects */}
      {tab === 'subjects' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Добавить предмет</p>
            <div className="flex gap-1.5 flex-wrap mb-3">
              {EMOJIS.map(e => (
                <button key={e} onClick={() => setSubjEmoji(e)}
                  className={`w-9 h-9 rounded-xl text-lg transition-all hover:scale-110 ${subjEmoji === e ? 'bg-white/20 ring-2 ring-cyan-400' : 'bg-white/6 hover:bg-white/12'}`}>
                  {e}
                </button>
              ))}
            </div>
            <input value={subjName} onChange={e => setSubjName(e.target.value)}
              placeholder="Название предмета..."
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-2" />
            <div className="flex gap-2 mb-3">
              <label className="text-white/40 text-xs self-center">Экзамен:</label>
              <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)}
                className="flex-1 bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
            </div>
            <div className="flex gap-2 mb-3">
              {SUBJECT_COLORS.map((c, i) => (
                <button key={i} onClick={() => setSubjColor(i)}
                  className={`w-7 h-7 rounded-full ${c.bg} flex items-center justify-center transition-all hover:scale-110 ${subjColor === i ? 'ring-2 ring-white/50' : ''}`}
                  style={{ background: c.hex + '40', border: `1px solid ${c.hex}60` }} />
              ))}
            </div>
            <button onClick={addSubject} disabled={!subjName.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-[1.02] transition-all">
              <Plus size={14} className="inline mr-1" /> Добавить
            </button>
          </div>

          <div className="space-y-3">
            {subjects.map((s, idx) => {
              const c = SUBJECT_COLORS[s.colorIdx || 0]
              const subjSessions = sessions.filter(x => x.subjectId === s.id)
              const subjMinutes = subjSessions.reduce((sum, x) => sum + x.duration, 0)
              return (
                <div key={s.id} className={`glass rounded-2xl p-4 animate-fade-up ${activeSubj === s.id ? `ring-1 ${c.ring}` : ''}`}
                  style={{ animationDelay: `${idx * 0.04}s` }}>
                  {editSubjId === s.id ? (
                    <div className="space-y-2">
                      <div className="flex gap-1.5 flex-wrap">
                        {EMOJIS.map(e => (
                          <button key={e} onClick={() => setEditSubj(f => ({ ...f, emoji: e }))}
                            className={`w-8 h-8 rounded-lg text-base transition-all ${editSubj.emoji === e ? 'bg-white/20 ring-2 ring-cyan-400' : 'bg-white/6 hover:bg-white/12'}`}>
                            {e}
                          </button>
                        ))}
                      </div>
                      <input value={editSubj.name} onChange={e => setEditSubj(f => ({ ...f, name: e.target.value }))} placeholder="Название..."
                        className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
                      <div className="flex gap-2 items-center">
                        <label className="text-white/40 text-xs">Экзамен:</label>
                        <input type="date" value={editSubj.examDate} onChange={e => setEditSubj(f => ({ ...f, examDate: e.target.value }))}
                          className="flex-1 bg-white/8 border border-white/10 rounded-xl px-3 py-2 text-white text-sm" />
                      </div>
                      <div className="flex gap-2">
                        {SUBJECT_COLORS.map((col, i) => (
                          <button key={i} onClick={() => setEditSubj(f => ({ ...f, colorIdx: i }))}
                            className={`w-7 h-7 rounded-full transition-all hover:scale-110 ${editSubj.colorIdx === i ? 'ring-2 ring-white/50' : ''}`}
                            style={{ background: col.hex + '40', border: `1px solid ${col.hex}60` }} />
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={saveSubj} className="flex-1 py-2 bg-cyan-500/80 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                        <button onClick={() => setEditSubjId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                      </div>
                    </div>
                  ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                      style={{ background: c.hex + '20', border: `1px solid ${c.hex}35` }}>
                      {s.emoji}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-semibold text-sm">{s.name}</p>
                      <p className={`text-xs ${c.text}`}>{subjMinutes} мин изучено</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setActiveSubj(s.id); setTimer(sessionMinutes * 60); setTab('timer') }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all hover:scale-105 bg-gradient-to-r ${idx % 2 === 0 ? 'from-cyan-500 to-blue-500' : 'from-purple-500 to-pink-500'} text-white`}>
                        Учить
                      </button>
                      <button onClick={() => startEditSubj(s)} className="text-white/15 hover:text-purple-400 transition-colors">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => update({ studySubjects: subjects.filter(x => x.id !== s.id) })}
                        className="text-white/15 hover:text-red-400 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  )}
                </div>
              )
            })}
            {subjects.length === 0 && (
              <div className="glass rounded-2xl p-12 text-center">
                <p className="text-4xl mb-3">🎓</p>
                <p className="text-white/40 text-sm">Добавь предмет для изучения</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Timer */}
      {tab === 'timer' && (
        <div className="animate-fade-in flex flex-col items-center">
          {/* Subject selector */}
          <div className="flex gap-2 flex-wrap justify-center mb-6">
            {subjects.map(s => (
              <button key={s.id} onClick={() => setActiveSubj(s.id)}
                className={`px-3 py-1.5 rounded-xl text-sm transition-all ${activeSubj === s.id ? 'bg-cyan-500/25 text-cyan-300 ring-1 ring-cyan-400/40' : 'glass text-white/40 hover:text-white/70'}`}>
                {s.emoji} {s.name}
              </button>
            ))}
          </div>

          <div className="relative w-48 h-48 mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
              <circle cx="100" cy="100" r="85" fill="none"
                stroke="url(#studyGrad)" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 85}
                strokeDashoffset={2 * Math.PI * 85 * (timer / (sessionMinutes * 60))}
                className="transition-all duration-1000" />
              <defs>
                <linearGradient id="studyGrad">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {activeSubj && <p className="text-lg mb-1">{subjects.find(s => s.id === activeSubj)?.emoji || '📚'}</p>}
              <p className="text-white font-bold text-4xl font-mono">{min}:{sec}</p>
              <p className="text-white/35 text-xs mt-1">{sessionMinutes} мин сессия</p>
            </div>
          </div>

          <div className="flex gap-3 mb-4">
            {[15, 25, 45, 60].map(m => (
              <button key={m} onClick={() => { setSessionMinutes(m); setTimer(m * 60); setRunning(false) }}
                className={`px-3 py-1.5 rounded-xl text-xs transition-all ${sessionMinutes === m ? 'bg-cyan-500/30 text-cyan-300' : 'glass text-white/40 hover:text-white/70'}`}>
                {m}м
              </button>
            ))}
          </div>

          <div className="flex gap-4 items-center">
            <button onClick={() => { setRunning(false); setTimer(sessionMinutes * 60) }}
              className="w-11 h-11 rounded-full glass flex items-center justify-center text-white/40 hover:text-white/70 transition-all">
              <RotateCcw size={16} />
            </button>
            <button onClick={() => setRunning(v => !v)}
              disabled={!activeSubj && subjects.length > 0}
              className="w-18 h-18 rounded-full flex items-center justify-center text-white shadow-2xl transition-all hover:scale-110 active:scale-95"
              style={{ width: '68px', height: '68px', background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', boxShadow: running ? '0 0 30px rgba(6,182,212,0.5)' : undefined }}>
              {running ? <Pause size={26} /> : <Play size={26} className="ml-1" />}
            </button>
            <div className="w-11 h-11 rounded-full glass flex items-center justify-center text-white/35 text-sm font-bold">
              {sessions.filter(s => s.date?.startsWith(todayKey)).length}
            </div>
          </div>
          {subjects.length > 0 && !activeSubj && (
            <p className="text-white/35 text-xs mt-4">Выбери предмет выше</p>
          )}
        </div>
      )}

      {/* Notes */}
      {tab === 'notes' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4">
            {subjects.length > 0 && (
              <div className="flex gap-2 flex-wrap mb-3">
                <button onClick={() => setNoteSubj('')}
                  className={`px-3 py-1 rounded-full text-xs transition-all ${!noteSubj ? 'bg-white/15 text-white' : 'glass text-white/40'}`}>
                  Все
                </button>
                {subjects.map(s => (
                  <button key={s.id} onClick={() => setNoteSubj(s.name)}
                    className={`px-3 py-1 rounded-full text-xs transition-all ${noteSubj === s.name ? 'bg-cyan-500/25 text-cyan-300' : 'glass text-white/40 hover:text-white/70'}`}>
                    {s.emoji} {s.name}
                  </button>
                ))}
              </div>
            )}
            <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
              placeholder="Записывай ключевые идеи, формулы, правила..."
              rows={3}
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 resize-none mb-3" />
            <button onClick={addNote} disabled={!noteText.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 transition-all hover:scale-[1.02]">
              Сохранить заметку
            </button>
          </div>
          <div className="space-y-2.5">
            {studyNotes.slice().reverse().map((n, idx) => (
              <div key={n.id} className="glass rounded-2xl p-4 animate-fade-up group"
                style={{ animationDelay: `${idx * 0.04}s` }}>
                {editNoteId === n.id ? (
                  <div className="space-y-2">
                    {subjects.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => setEditNoteSubj('')}
                          className={`px-2.5 py-1 rounded-full text-xs transition-all ${!editNoteSubj ? 'bg-white/15 text-white' : 'glass text-white/40'}`}>Все</button>
                        {subjects.map(s => (
                          <button key={s.id} onClick={() => setEditNoteSubj(s.name)}
                            className={`px-2.5 py-1 rounded-full text-xs transition-all ${editNoteSubj === s.name ? 'bg-cyan-500/25 text-cyan-300' : 'glass text-white/40 hover:text-white/70'}`}>
                            {s.emoji} {s.name}
                          </button>
                        ))}
                      </div>
                    )}
                    <textarea value={editNoteText} onChange={e => setEditNoteText(e.target.value)} rows={3} autoFocus
                      className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm resize-none" />
                    <div className="flex gap-2">
                      <button onClick={saveNote} className="flex-1 py-2 bg-cyan-500/80 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                      <button onClick={() => setEditNoteId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      {n.subject && <span className="text-cyan-400/70 text-xs mb-1 block">{n.subject}</span>}
                      <p className="text-white/70 text-sm leading-relaxed">{n.text}</p>
                      <p className="text-white/25 text-xs mt-1">{format(new Date(n.date), 'd MMM HH:mm', { locale: ru })}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEditNote(n)} className="text-white/15 hover:text-purple-400 transition-colors"><Pencil size={13} /></button>
                      <button onClick={() => update({ studyNotes: studyNotes.filter(x => x.id !== n.id) })}
                        className="text-white/15 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flashcards */}
      {tab === 'cards' && (
        <div className="animate-fade-in">
          {/* Add card form */}
          <div className="glass rounded-2xl p-4 mb-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Новая карточка</p>
            <input value={cardFront} onChange={e => setCardFront(e.target.value)}
              placeholder="Вопрос / термин..."
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-2" />
            <input value={cardBack} onChange={e => setCardBack(e.target.value)}
              placeholder="Ответ / определение..."
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-3" />
            <button onClick={addCard} disabled={!cardFront.trim() || !cardBack.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 transition-all hover:scale-[1.02]">
              Добавить карточку
            </button>
          </div>

          {/* Practice */}
          {flashcards.length > 0 && (
            <div className="mb-4">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Практика ({flashcards.length} карточек)</p>
              <div className="relative">
                {(() => {
                  const card = flashcards[currentCard % flashcards.length]
                  const accuracy = card.attempts > 0 ? Math.round((card.correct / card.attempts) * 100) : null
                  return (
                    <div>
                      <div className="glass rounded-2xl p-6 cursor-pointer min-h-32 flex flex-col items-center justify-center text-center transition-all hover:bg-white/8 active:scale-[0.98]"
                        style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(236,72,153,0.08))' }}
                        onClick={() => setShowBack(v => !v)}>
                        {!showBack ? (
                          <>
                            <p className="text-white/40 text-xs mb-3">Вопрос — нажми чтобы увидеть ответ</p>
                            <p className="text-white font-semibold text-lg">{card.front}</p>
                          </>
                        ) : (
                          <>
                            <p className="text-white/40 text-xs mb-3">Ответ</p>
                            <p className="text-white font-semibold text-lg text-green-300">{card.back}</p>
                          </>
                        )}
                        {accuracy !== null && (
                          <p className="text-white/25 text-xs mt-3">Точность: {accuracy}%</p>
                        )}
                      </div>
                      {showBack && (
                        <div className="flex gap-3 mt-3 animate-slide-up">
                          <button onClick={() => markCard(false)}
                            className="flex-1 py-3 rounded-xl bg-red-500/20 text-red-300 text-sm font-medium hover:bg-red-500/30 transition-all">
                            😕 Не знал(а)
                          </button>
                          <button onClick={() => markCard(true)}
                            className="flex-1 py-3 rounded-xl bg-green-500/20 text-green-300 text-sm font-medium hover:bg-green-500/30 transition-all">
                            ✅ Знал(а)!
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })()}
              </div>
            </div>
          )}

          {/* Manage all cards */}
          {flashcards.length > 0 && (
            <div className="space-y-2">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-2">Все карточки</p>
              {flashcards.map(card => (
                <div key={card.id} className="glass rounded-xl p-3 group">
                  {editCardId === card.id ? (
                    <div className="space-y-2">
                      <input value={editCard.front} onChange={e => setEditCard(f => ({ ...f, front: e.target.value }))} placeholder="Вопрос / термин..." autoFocus
                        className="w-full bg-white/6 border border-white/10 rounded-lg px-3 py-2 text-sm text-white" />
                      <input value={editCard.back} onChange={e => setEditCard(f => ({ ...f, back: e.target.value }))} placeholder="Ответ / определение..."
                        className="w-full bg-white/6 border border-white/10 rounded-lg px-3 py-2 text-sm text-white" />
                      <div className="flex gap-2">
                        <button onClick={saveCard} className="flex-1 py-1.5 bg-purple-500/80 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                        <button onClick={() => setEditCardId(null)} className="flex-1 py-1.5 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-white/80 text-sm truncate">{card.front}</p>
                        <p className="text-white/40 text-xs truncate">{card.back}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEditCard(card)} className="text-white/15 hover:text-purple-400 transition-colors"><Pencil size={13} /></button>
                        <button onClick={() => removeCard(card.id)} className="text-white/15 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {flashcards.length === 0 && (
            <div className="glass rounded-2xl p-10 text-center">
              <p className="text-4xl mb-2">🃏</p>
              <p className="text-white/40 text-sm">Создай карточки для повторения материала</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
