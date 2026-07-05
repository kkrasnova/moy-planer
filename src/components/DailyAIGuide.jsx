import { useAICompanion } from '../context/AICompanionContext'
import { generateDailyBriefing } from '../lib/aiCompanion'
import { useStore } from '../store/useStore'
import Card, { CardHeader } from './ui/Card'
import { Bot, MessageCircle } from 'lucide-react'

export default function DailyAIGuide() {
  const data = useStore()
  const { setOpen, sendMessage } = useAICompanion()
  const briefing = generateDailyBriefing(data)
  const preview = briefing.split('\n').slice(0, 4).join('\n')

  return (
    <Card className="border border-violet-200/60 bg-gradient-to-br from-violet-50/80 to-white">
      <CardHeader
        title="AI на сегодня"
        subtitle="твой директор · спроси в любой момент"
        action={(
          <button type="button" onClick={() => setOpen(true)} className="text-violet-600 p-1.5 rounded-xl hover:bg-violet-100">
            <MessageCircle size={18} />
          </button>
        )}
      />
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shrink-0">
          <Bot size={20} className="text-white" />
        </div>
        <p className="text-sm text-secondary leading-relaxed whitespace-pre-line flex-1">{preview}</p>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        {['Что делать сейчас?', 'Как выполнить задачу?', 'Я устала'].map(p => (
          <button key={p} type="button" onClick={() => { setOpen(true); sendMessage(p) }}
            className="text-xs px-3 py-1.5 rounded-full bg-violet-500/12 text-violet-700 hover:bg-violet-500/20 font-medium">
            {p}
          </button>
        ))}
      </div>
    </Card>
  )
}
