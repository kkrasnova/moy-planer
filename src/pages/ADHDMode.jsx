import { useState, useEffect, useRef } from 'react'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { Check, Play, Pause, RotateCcw, Volume2, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { celebrate, pop } from '../lib/celebrate'

export default function ADHDMode() {
  const data = useStore()
  const todayKey = format(new Date(), 'yyyy-MM-dd')
  const weekly = (data.weeklyTasks || {})[todayKey] || []
  const main = (data.tasks || []).filter(t => !t.done)
  const allTasks = [...weekly.filter(t => !t.done), ...main].slice(0, 20)

  const [idx, setIdx] = useState(0)
  const [seconds, setSeconds] = useState(15 * 60)
  const [running, setRunning] = useState(false)
  const [voiceOn, setVoiceOn] = useState(false)
  const intervalRef = useRef(null)

  const task = allTasks[Math.min(idx, Math.max(0, allTasks.length - 1))] || null

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000)
    } else clearInterval(intervalRef.current)
    return () => clearInterval(intervalRef.current)
  }, [running])

  useEffect(() => {
    if (voiceOn && task && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(`Следующая задача: ${task.text}`)
      u.lang = 'ru-RU'
      speechSynthesis.cancel()
      speechSynthesis.speak(u)
    }
  }, [idx, voiceOn])

  const complete = (el) => {
    if (!task) return
    if (weekly.some(t => t.id === task.id)) {
      update({
        weeklyTasks: {
          ...data.weeklyTasks,
          [todayKey]: weekly.map(t => t.id === task.id ? { ...t, done: true } : t),
        },
      })
    } else {
      update({
        tasks: (data.tasks || []).map(t => t.id === task.id ? { ...t, done: true, doneAt: new Date().toISOString() } : t),
      })
    }
    if (el) { pop(el); celebrate(el) }
    setSeconds(15 * 60)
    setRunning(false)
  }

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="min-h-[80vh] flex flex-col p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="flex items-center gap-2 text-white/50 hover:text-white text-sm">
          <ArrowLeft size={16} /> Назад
        </Link>
        <button onClick={() => setVoiceOn(v => !v)} className={`p-2 rounded-xl ${voiceOn ? 'bg-purple-500/30 text-purple-300' : 'text-white/30'}`}>
          <Volume2 size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <p className="text-white/40 text-sm uppercase tracking-widest mb-4">ADHD Mode · одна задача</p>

        {task ? (
          <>
            <p className="text-white text-2xl sm:text-3xl font-bold leading-snug max-w-md mb-8">{task.text}</p>
            <p className="text-white/30 text-sm mb-8">{idx + 1} из {allTasks.length}</p>
          </>
        ) : (
          <div className="mb-8">
            <p className="text-6xl mb-4">🎉</p>
            <p className="text-white text-xl font-bold">Все задачи сделаны!</p>
          </div>
        )}

        <div className="text-5xl font-mono text-purple-300 mb-6 tabular-nums">{fmt(seconds)}</div>

        <div className="flex gap-4 mb-8">
          <button onClick={() => setRunning(r => !r)}
            className="w-16 h-16 rounded-full bg-purple-500 flex items-center justify-center text-white shadow-lg hover:scale-105 transition-transform">
            {running ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          <button onClick={() => { setSeconds(15 * 60); setRunning(false) }}
            className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white">
            <RotateCcw size={24} />
          </button>
        </div>

        {task && (
          <button onClick={(e) => complete(e.currentTarget)}
            className="w-full max-w-sm py-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 text-white text-xl font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-opacity shadow-xl">
            <Check size={28} /> Готово!
          </button>
        )}
      </div>

      <p className="text-center text-white/20 text-xs mt-4">Минимум отвлекающих элементов · крупные кнопки · таймер 15 мин</p>
    </div>
  )
}
