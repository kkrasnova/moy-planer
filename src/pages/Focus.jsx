import { useState, useEffect, useRef } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { Play, Pause, RotateCcw, Check, Zap, Brain, Coffee } from 'lucide-react'
import { format } from 'date-fns'

const MODES = [
  { label: 'Помодоро', work: 25, break: 5, color: 'from-purple-500 to-pink-500', emoji: '🍅', bg: 'rgba(139,92,246,0.15)' },
  { label: 'Глубокий', work: 50, break: 10, color: 'from-indigo-500 to-purple-500', emoji: '🧠', bg: 'rgba(99,102,241,0.15)' },
  { label: 'Быстрый', work: 15, break: 3, color: 'from-emerald-500 to-teal-500', emoji: '⚡', bg: 'rgba(16,185,129,0.15)' },
  { label: 'Свой', work: 30, break: 7, color: 'from-rose-500 to-orange-500', emoji: '🎯', bg: 'rgba(244,63,94,0.15)', custom: true },
]

const TIPS = [
  '🌱 Начни с самой маленькой задачи — 2 минуты!',
  '🎯 Сфокусируйся только на одном деле',
  '📵 Убери телефон подальше на время работы',
  '⏰ Поставь таймер — 25 минут работы',
  '💪 Ты уже начала — это главное!',
  '🌊 Вхождение в поток требует 5 минут',
  '🎵 Включи музыку для концентрации',
  '✅ Разбей задачу на шаги по 5 минут',
  '🚫 "Идеально" — враг "хорошего". Начни сейчас!',
  '💎 Будущая ты скажет спасибо нынешней',
  '☕ Сделай чай/кофе перед сессией',
  '🪟 Проветри комнату для свежего воздуха',
]

const SOUNDS = [
  { emoji: '🌊', label: 'Океан', freq: 200 },
  { emoji: '🌧️', label: 'Дождь', freq: 150 },
  { emoji: '☕', label: 'Кафе', freq: 300 },
  { emoji: '🌲', label: 'Лес', freq: 250 },
]

export default function Focus() {
  const data = useStore()
  const [modeIdx, setModeIdx] = useState(0)
  const [isWork, setIsWork] = useState(true)
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(MODES[0].work * 60)
  const [task, setTask] = useState('')
  const [sessions, setSessions] = useState(0)
  const [tipIdx, setTipIdx] = useState(Math.floor(Math.random() * TIPS.length))
  const [customWork, setCustomWork] = useState(30)
  const [customBreak, setCustomBreak] = useState(7)
  const [soundActive, setSoundActive] = useState(null)
  const intervalRef = useRef(null)

  const mode = { ...MODES[modeIdx], work: modeIdx === 3 ? customWork : MODES[modeIdx].work, break: modeIdx === 3 ? customBreak : MODES[modeIdx].break }

  useEffect(() => {
    setSeconds((isWork ? mode.work : mode.break) * 60)
    setRunning(false)
  }, [modeIdx, customWork, customBreak])

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            if (isWork) {
              setSessions(n => n + 1)
              const newXp = (data.xp || 0) + 20
              const newLevel = Math.floor(newXp / 100) + 1
              update({
                focusSessions: [...(data.focusSessions || []), {
                  id: Date.now(), task, mode: mode.label, duration: mode.work, date: new Date().toISOString()
                }],
                xp: newXp,
                level: newLevel,
              })
            }
            setIsWork(w => !w)
            return (isWork ? mode.break : mode.work) * 60
          }
          return s - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const reset = () => {
    setRunning(false)
    setIsWork(true)
    setSeconds(mode.work * 60)
    setSessions(0)
  }

  const min = Math.floor(seconds / 60).toString().padStart(2, '0')
  const sec = (seconds % 60).toString().padStart(2, '0')
  const total = (isWork ? mode.work : mode.break) * 60
  const pct = ((total - seconds) / total) * 100
  const r = 90
  const circumference = 2 * Math.PI * r

  const todayKey = format(new Date(), 'yyyy-MM-dd')
  const focusSessions = data.focusSessions || []
  const todaySessions = focusSessions.filter(s => s.date?.startsWith(todayKey))
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0)
  const weekMinutes = focusSessions.filter(s => {
    const d = new Date(s.date)
    return (new Date() - d) / (1000 * 60 * 60 * 24) < 7
  }).reduce((sum, s) => sum + s.duration, 0)

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Режим фокуса" emoji="⚡" subtitle="победи прокрастинацию" />

      {/* Tip */}
      <div className="glass rounded-2xl p-4 mb-5 flex items-center gap-3 cursor-pointer hover:bg-white/8 transition-colors" onClick={() => setTipIdx(i => (i + 1) % TIPS.length)}>
        <span className="text-2xl shrink-0">{TIPS[tipIdx].split(' ')[0]}</span>
        <p className="text-white/75 text-sm flex-1">{TIPS[tipIdx].substring(TIPS[tipIdx].indexOf(' ') + 1)}</p>
        <span className="text-white/20 text-xs shrink-0">Тап →</span>
      </div>

      {/* Mode select */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        {MODES.map((m, i) => (
          <button key={m.label} onClick={() => setModeIdx(i)}
            className={`py-2.5 rounded-xl text-xs font-medium transition-all flex flex-col items-center gap-1 ${
              modeIdx === i
                ? `bg-gradient-to-br ${m.color} text-white shadow-lg scale-105`
                : 'glass text-white/45 hover:text-white/75'
            }`}>
            <span className="text-lg">{m.emoji}</span>
            <span>{m.label}</span>
            {modeIdx !== i && <span className="text-white/25 text-xs">{m.work}м</span>}
          </button>
        ))}
      </div>

      {/* Custom mode settings */}
      {modeIdx === 3 && (
        <div className="glass rounded-2xl p-4 mb-5 animate-scale-in">
          <p className="text-white/40 text-xs mb-3">Настрой свои интервалы</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs text-white/50 mb-2">
                <span>Работа</span><span className="text-rose-400 font-bold">{customWork} мин</span>
              </div>
              <input type="range" min={5} max={90} step={5} value={customWork}
                onChange={e => setCustomWork(Number(e.target.value))}
                className="w-full h-2 rounded-full" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-white/50 mb-2">
                <span>Перерыв</span><span className="text-emerald-400 font-bold">{customBreak} мин</span>
              </div>
              <input type="range" min={2} max={30} step={1} value={customBreak}
                onChange={e => setCustomBreak(Number(e.target.value))}
                className="w-full h-2 rounded-full" />
            </div>
          </div>
        </div>
      )}

      {/* Task input */}
      <input value={task} onChange={e => setTask(e.target.value)}
        placeholder="На чём фокусируемся сейчас? (необязательно)"
        className="w-full glass rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm mb-5 border-0 focus:ring-1 focus:ring-purple-500/50 transition-all" />

      {/* Timer */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative w-56 h-56">
          {/* Background glow */}
          <div className="absolute inset-0 rounded-full transition-all duration-1000"
            style={{ boxShadow: running ? `0 0 60px ${isWork ? 'rgba(139,92,246,0.3)' : 'rgba(16,185,129,0.3)'}` : 'none' }} />
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <circle cx="100" cy="100" r={r} fill="none"
              stroke="url(#timerGrad)" strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (pct / 100) * circumference}
              className="transition-all duration-1000"
            />
            <defs>
              <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={isWork ? '#8b5cf6' : '#10b981'} />
                <stop offset="100%" stopColor={isWork ? '#ec4899' : '#06b6d4'} />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className={`text-xs font-medium mb-2 px-3 py-1 rounded-full ${
              isWork ? 'bg-purple-500/20 text-purple-300' : 'bg-emerald-500/20 text-emerald-300'
            }`}>
              {isWork ? `🎯 Работа • ${mode.work}м` : `☕ Перерыв • ${mode.break}м`}
            </p>
            <p className="text-white font-bold text-5xl font-mono tabular-nums">{min}:{sec}</p>
            {sessions > 0 && (
              <div className="flex items-center gap-1 mt-2">
                {Array.from({ length: Math.min(sessions, 8) }, (_, i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-purple-400/60" />
                ))}
                <span className="text-white/30 text-xs ml-1">× {sessions}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-5">
          <button onClick={reset} className="w-11 h-11 rounded-full glass flex items-center justify-center text-white/40 hover:text-white/70 transition-all hover:scale-110">
            <RotateCcw size={16} />
          </button>
          <button onClick={() => setRunning(v => !v)}
            className={`w-18 h-18 rounded-full flex items-center justify-center text-white shadow-2xl transition-all hover:scale-110 active:scale-95 bg-gradient-to-br ${mode.color}`}
            style={{ width: '72px', height: '72px', boxShadow: running ? `0 0 30px rgba(139,92,246,0.5)` : undefined }}>
            {running ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          <div className="w-11 h-11 rounded-full glass flex items-center justify-center text-white/30 text-sm font-bold">
            {sessions}
          </div>
        </div>
      </div>

      {/* Sounds */}
      <div className="glass rounded-2xl p-4 mb-5">
        <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Звуки для концентрации</p>
        <div className="flex gap-2">
          {SOUNDS.map(s => (
            <button key={s.label} onClick={() => setSoundActive(soundActive === s.label ? null : s.label)}
              className={`flex-1 py-2.5 rounded-xl text-center transition-all hover:scale-105 ${
                soundActive === s.label ? 'bg-purple-500/30 ring-1 ring-purple-400/50' : 'glass hover:bg-white/10'
              }`}>
              <div className="text-xl mb-0.5">{s.emoji}</div>
              <p className="text-white/40 text-xs">{s.label}</p>
              {soundActive === s.label && <div className="flex justify-center gap-0.5 mt-1">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-0.5 bg-purple-400 rounded-full animate-pulse-slow" style={{ height: `${6 + i * 3}px`, animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>}
            </button>
          ))}
        </div>
        {soundActive && <p className="text-white/20 text-xs text-center mt-2">(Подключи наушники для звуков — скоро!)</p>}
      </div>

      {/* Today stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="glass rounded-2xl p-4 text-center">
          <Brain size={16} className="text-purple-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{todaySessions.length}</p>
          <p className="text-white/35 text-xs">Сессий сегодня</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Zap size={16} className="text-emerald-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{todayMinutes}</p>
          <p className="text-white/35 text-xs">Минут в фокусе</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Coffee size={16} className="text-amber-400 mx-auto mb-2" />
          <p className="text-white font-bold text-xl">{weekMinutes}</p>
          <p className="text-white/35 text-xs">Мин за неделю</p>
        </div>
      </div>

      {/* Session log */}
      {focusSessions.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <p className="text-white/35 text-xs uppercase tracking-wider mb-3">История сессий</p>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {focusSessions.slice().reverse().slice(0, 20).map(s => (
              <div key={s.id} className="flex items-center gap-3 text-sm py-1">
                <div className="w-9 h-9 rounded-xl bg-purple-500/15 flex items-center justify-center text-xs font-bold text-purple-300 shrink-0">
                  {s.duration}м
                </div>
                <div className="flex-1">
                  <p className="text-white/60 text-xs truncate">{s.task || s.mode || 'Фокус'}</p>
                  <p className="text-white/25 text-xs">{format(new Date(s.date), 'dd.MM HH:mm')}</p>
                </div>
                <Check size={13} className="text-green-400 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
