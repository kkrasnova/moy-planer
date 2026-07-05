import { useState, useEffect, useRef } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Sun, Moon, Plus, Trash2, Check, Play, Pause, RotateCcw, ChevronUp, ChevronDown, GripVertical, Star } from 'lucide-react'

const DEFAULT_MORNING = [
  { id: 'm1', text: 'Стакан воды сразу после пробуждения', duration: 1, emoji: '💧' },
  { id: 'm2', text: 'Растяжка или йога', duration: 10, emoji: '🧘' },
  { id: 'm3', text: 'Умыться и чистить зубы', duration: 5, emoji: '🪥' },
  { id: 'm4', text: 'Записать 3 намерения на день', duration: 3, emoji: '✍️' },
  { id: 'm5', text: 'Завтрак', duration: 15, emoji: '🍳' },
]

const DEFAULT_EVENING = [
  { id: 'e1', text: 'Выключить экраны за час до сна', duration: 5, emoji: '📵' },
  { id: 'e2', text: 'Записать 3 хорошие вещи за день', duration: 5, emoji: '📔' },
  { id: 'e3', text: 'Вечерний уход за кожей', duration: 10, emoji: '✨' },
  { id: 'e4', text: 'Подготовить одежду на завтра', duration: 3, emoji: '👗' },
  { id: 'e5', text: 'Медитация или дыхание', duration: 5, emoji: '🌙' },
]

const EMOJIS = ['💧', '🧘', '🪥', '✍️', '🍳', '📚', '🏃', '🎵', '☕', '🌞', '💪', '🧹', '📵', '📔', '✨', '👗', '🌙', '💊', '🙏', '🎯', '🧴', '🌿']

function TimerDisplay({ seconds }) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return <span className="font-mono tabular-nums">{m}:{s}</span>
}

function RoutineStep({ step, done, onToggle, onDelete, onUpdate, active, onActivate, timerSeconds, running, onTimer, emojis }) {
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(step.text)
  const [editDur, setEditDur] = useState(step.duration)
  const [editEmoji, setEditEmoji] = useState(step.emoji)

  const startEditing = () => {
    setEditText(step.text)
    setEditDur(step.duration)
    setEditEmoji(step.emoji)
    setEditing(true)
  }

  return (
    <div className={`glass rounded-xl p-3 mb-2 transition-all group ${done ? 'opacity-60' : ''} ${active ? 'ring-1 ring-purple-400/50' : ''}`}>
      <div className="flex items-start gap-3">
        {/* Check */}
        <button onClick={onToggle}
          className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
            done ? 'border-green-400 bg-green-400/25' : 'border-white/25 hover:border-purple-400'
          }`}>
          {done && <Check size={11} className="text-green-400" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {editing ? (
            <div>
              {emojis && (
                <div className="flex gap-1 flex-wrap mb-2">
                  {emojis.map(e => (
                    <button key={e} onClick={() => setEditEmoji(e)}
                      className={`w-7 h-7 rounded-lg text-sm transition-all ${editEmoji === e ? 'bg-white/20 ring-1 ring-purple-400' : 'bg-white/5 hover:bg-white/12'}`}>
                      {e}
                    </button>
                  ))}
                </div>
              )}
              <input value={editText} onChange={e => setEditText(e.target.value)}
                className="w-full bg-white/8 rounded-lg px-2 py-1 text-white text-sm border-0 outline-none mb-1" />
              <div className="flex gap-2 items-center">
                <span className="text-white/30 text-xs">Мин:</span>
                <input type="number" value={editDur} onChange={e => setEditDur(Number(e.target.value))}
                  className="w-14 bg-white/8 rounded-lg px-2 py-1 text-white text-xs border-0 outline-none" />
                <button onClick={() => { onUpdate({ ...step, text: editText, duration: editDur, emoji: editEmoji }); setEditing(false) }}
                  className="px-2 py-1 bg-purple-500/30 text-purple-300 rounded-lg text-xs">Ок</button>
                <button onClick={() => setEditing(false)} className="px-2 py-1 glass text-white/40 rounded-lg text-xs">×</button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-lg">{step.emoji}</span>
              <p className={`text-sm flex-1 ${done ? 'line-through text-white/35' : 'text-white/75'}`}>{step.text}</p>
            </div>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-white/25 text-xs">{step.duration} мин</span>
            {active && !done && (
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-mono ${timerSeconds <= 30 ? 'text-red-400' : 'text-purple-300'}`}>
                  <TimerDisplay seconds={timerSeconds} />
                </span>
                <button onClick={onTimer}
                  className={`p-1 rounded-full transition-all ${running ? 'bg-orange-500/25 text-orange-300' : 'bg-purple-500/25 text-purple-300'}`}>
                  {running ? <Pause size={10} /> : <Play size={10} />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          {!done && !active && (
            <button onClick={onActivate} className="p-1 text-white/25 hover:text-purple-400 transition-colors" title="Запустить таймер">
              <Play size={11} />
            </button>
          )}
          <button onClick={startEditing} className="p-1 text-white/25 hover:text-white/60 transition-colors" title="Редактировать">
            <Star size={11} />
          </button>
          <button onClick={onDelete} className="p-1 text-white/20 hover:text-red-400 transition-colors">
            <Trash2 size={11} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Routine() {
  const data = useStore()
  const [tab, setTab] = useState('morning')
  const [newText, setNewText] = useState('')
  const [newEmoji, setNewEmoji] = useState('✨')
  const [newDur, setNewDur] = useState(5)
  const [activeStep, setActiveStep] = useState(null)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef(null)

  const today = format(new Date(), 'yyyy-MM-dd')
  const routines = data.routines || { morning: [], evening: [] }
  const morningSteps = routines.morning?.length > 0 ? routines.morning : DEFAULT_MORNING
  const eveningSteps = routines.evening?.length > 0 ? routines.evening : DEFAULT_EVENING
  const steps = tab === 'morning' ? morningSteps : eveningSteps

  const logs = data.routineLogs || {}
  const todayLog = logs[today] || {}
  const doneIds = todayLog[tab] || []

  // Timer
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            setActiveStep(null)
            return 0
          }
          return t - 1
        })
      }, 1000)
    } else clearInterval(intervalRef.current)
    return () => clearInterval(intervalRef.current)
  }, [running])

  const activateStep = (step) => {
    setActiveStep(step.id)
    setTimerSeconds(step.duration * 60)
    setRunning(true)
  }

  const toggleTimer = () => setRunning(v => !v)

  const toggleDone = (id) => {
    const next = doneIds.includes(id) ? doneIds.filter(x => x !== id) : [...doneIds, id]
    update({ routineLogs: { ...logs, [today]: { ...todayLog, [tab]: next } } })
    if (activeStep === id && !doneIds.includes(id)) { setActiveStep(null); setRunning(false) }
  }

  const addStep = () => {
    if (!newText.trim()) return
    const step = { id: Date.now().toString(), text: newText.trim(), emoji: newEmoji, duration: newDur }
    const key = tab === 'morning' ? 'morning' : 'evening'
    const current = tab === 'morning' ? morningSteps : eveningSteps
    update({ routines: { ...routines, [key]: [...current, step] } })
    setNewText('')
  }

  const deleteStep = (id) => {
    const key = tab === 'morning' ? 'morning' : 'evening'
    const current = tab === 'morning' ? morningSteps : eveningSteps
    update({ routines: { ...routines, [key]: current.filter(s => s.id !== id) } })
  }

  const updateStep = (updated) => {
    const key = tab === 'morning' ? 'morning' : 'evening'
    const current = tab === 'morning' ? morningSteps : eveningSteps
    update({ routines: { ...routines, [key]: current.map(s => s.id === updated.id ? updated : s) } })
  }

  const pct = steps.length ? Math.round(doneIds.length / steps.length * 100) : 0
  const totalMins = steps.reduce((s, x) => s + x.duration, 0)
  const doneMins = steps.filter(s => doneIds.includes(s.id)).reduce((s, x) => s + x.duration, 0)

  // streak
  const routineStreak = (() => {
    let s = 0; let d = new Date()
    while (true) {
      const k = format(d, 'yyyy-MM-dd')
      const l = (logs[k] || {})[tab] || []
      const stps = tab === 'morning' ? morningSteps : eveningSteps
      if (l.length >= stps.length / 2) { s++; d = new Date(d.getTime() - 86400000) } else break
    }
    return s
  })()

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <PageHeader
          kicker={`${doneMins}/${totalMins} мин · стрик ${routineStreak} дней`}
          title="Рутина" emoji={tab === 'morning' ? '☀️' : '🌙'} subtitle="ритм твоего дня" />
        <div className="text-right">
          <p className={`font-bold text-3xl ${pct === 100 ? 'text-green-400' : 'text-white'}`}>{pct}%</p>
          <p className="text-white/30 text-xs">сегодня</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        <button onClick={() => setTab('morning')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
            tab === 'morning' ? 'bg-yellow-500/20 text-yellow-300 ring-1 ring-yellow-400/40' : 'glass text-white/40 hover:text-white/70'
          }`}>
          <Sun size={15} /> Утро
        </button>
        <button onClick={() => setTab('evening')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
            tab === 'evening' ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/40' : 'glass text-white/40 hover:text-white/70'
          }`}>
          <Moon size={15} /> Вечер
        </button>
      </div>

      {/* Progress */}
      <div className="glass rounded-2xl p-4 mb-5">
        <div className="h-3 bg-white/6 rounded-full overflow-hidden mb-2">
          <div className={`h-full rounded-full transition-all duration-700 ${pct === 100 ? 'bg-gradient-to-r from-green-400 to-emerald-400' : tab === 'morning' ? 'bg-gradient-to-r from-yellow-400 to-orange-400' : 'bg-gradient-to-r from-indigo-400 to-purple-400'}`}
            style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-xs text-white/35">
          <span>{doneIds.length} из {steps.length} шагов</span>
          {pct === 100 && <span className="text-green-400 font-medium">🎉 Рутина выполнена!</span>}
        </div>
      </div>

      {/* Steps */}
      <div className="mb-5">
        {steps.map(step => (
          <RoutineStep key={step.id} step={step}
            done={doneIds.includes(step.id)}
            active={activeStep === step.id}
            timerSeconds={activeStep === step.id ? timerSeconds : step.duration * 60}
            running={running && activeStep === step.id}
            onToggle={() => toggleDone(step.id)}
            onDelete={() => deleteStep(step.id)}
            onUpdate={updateStep}
            onActivate={() => activateStep(step)}
            onTimer={toggleTimer}
            emojis={EMOJIS}
          />
        ))}
      </div>

      {/* Add new step */}
      <div className="glass rounded-2xl p-4">
        <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Добавить шаг</p>
        <div className="flex gap-1.5 flex-wrap mb-3">
          {EMOJIS.map(e => (
            <button key={e} onClick={() => setNewEmoji(e)}
              className={`w-8 h-8 rounded-lg text-base transition-all hover:scale-110 ${newEmoji === e ? 'bg-white/20 ring-1 ring-purple-400' : 'bg-white/5 hover:bg-white/12'}`}>
              {e}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mb-3">
          <input value={newText} onChange={e => setNewText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addStep()}
            placeholder="Название шага..."
            className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/25" />
          <div className="flex items-center gap-1 glass rounded-xl px-3">
            <span className="text-white/30 text-xs">мин:</span>
            <input type="number" value={newDur} onChange={e => setNewDur(Number(e.target.value))}
              className="w-10 bg-transparent text-white text-sm text-center border-0 outline-none" />
          </div>
        </div>
        <button onClick={addStep} disabled={!newText.trim()}
          className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all hover:scale-[1.02] disabled:opacity-40 text-white ${
            tab === 'morning' ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'
          }`}>
          <Plus size={14} className="inline mr-1" /> Добавить шаг
        </button>
      </div>
    </div>
  )
}
