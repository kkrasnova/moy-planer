import { useState } from 'react'
import { format } from 'date-fns'
import { useStore, update } from '../store/useStore'
import { MOOD_OPTIONS, getMoodRecommendation } from '../lib/moodRecommendations'
import Card, { CardHeader } from './ui/Card'
import { Sparkles, X } from 'lucide-react'

export default function MorningCheckIn({ onDone }) {
  const data = useStore()
  const todayKey = format(new Date(), 'yyyy-MM-dd')
  const existing = (data.dailyPlans || {})[todayKey]
  const [selected, setSelected] = useState(null)
  const [dismissed, setDismissed] = useState(false)

  const hour = new Date().getHours()
  const isMorning = hour >= 5 && hour < 14
  const alreadyDone = existing?.checkedIn

  if (!isMorning || alreadyDone || dismissed) return null

  const save = (opt) => {
    const rec = getMoodRecommendation(opt.score, opt.key)
    const moods = (data.moods || []).filter(m => m.date !== todayKey)
    update({
      moods: [...moods, { id: Date.now(), date: todayKey, score: opt.score, emoji: opt.emoji, mood: opt.score, tags: [opt.label] }],
      dailyPlans: {
        ...(data.dailyPlans || {}),
        [todayKey]: { moodScore: opt.score, moodKey: opt.key, taskLimit: rec.taskLimit, ...rec, checkedIn: true },
      },
    })
    setSelected(opt)
    onDone?.()
  }

  if (selected) {
    const rec = getMoodRecommendation(selected.score, selected.key)
    return (
      <Card className="border-2 border-brand-blue/30 bg-gradient-to-br from-brand-sky/30 to-white">
        <div className="flex items-start gap-3">
          <span className="text-3xl">{selected.emoji}</span>
          <div className="flex-1">
            <p className="font-display font-bold text-ink text-lg">{rec.title}</p>
            <p className="text-secondary text-sm mt-1 leading-relaxed">{rec.message}</p>
            <ul className="mt-3 space-y-1">
              {rec.tips.map((t, i) => (
                <li key={i} className="text-xs text-muted flex items-center gap-2">
                  <Sparkles size={12} className="text-brand-blue shrink-0" /> {t}
                </li>
              ))}
            </ul>
            <p className="text-brand-blue text-xs font-bold mt-3">Фокус: до {rec.taskLimit} главных задач</p>
          </div>
          <button onClick={() => setDismissed(true)} className="text-muted hover:text-ink p-1"><X size={16} /></button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-brand-peach/40">
      <CardHeader title="Как ты сегодня?" subtitle="Утренний check-in — подберём план дня" />
      <div className="flex flex-wrap gap-2 justify-center">
        {MOOD_OPTIONS.map(opt => (
          <button key={opt.key} onClick={() => save(opt)}
            className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl bg-surface-muted hover:bg-brand-sky/50 hover:scale-105 transition-all min-w-[72px]">
            <span className="text-2xl">{opt.emoji}</span>
            <span className="text-[10px] font-bold text-secondary text-center leading-tight">{opt.label}</span>
          </button>
        ))}
      </div>
    </Card>
  )
}
