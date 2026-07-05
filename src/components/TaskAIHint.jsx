import { useState } from 'react'
import { Bot, ChevronDown, ChevronUp } from 'lucide-react'
import { getTaskGuide } from '../lib/aiCompanion'
import { useAICompanionOptional } from '../context/AICompanionContext'

export default function TaskAIHint({ task, compact }) {
  const [open, setOpen] = useState(false)
  const companion = useAICompanionOptional()
  const guide = getTaskGuide(task)

  if (compact) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          if (companion) {
            companion.setOpen(true)
            companion.sendMessage(`Как: ${task.text}`)
          } else {
            setOpen(v => !v)
          }
        }}
        className="text-violet-500 hover:text-violet-700 p-0.5 shrink-0"
        title="Спросить AI"
      >
        <Bot size={14} />
      </button>
    )
  }

  return (
    <div className="mt-2">
      <button type="button" onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 text-xs text-violet-600 hover:text-violet-800 font-medium">
        <Bot size={12} />
        AI: как сделать
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      {open && (
        <p className="text-xs text-secondary mt-1.5 pl-5 leading-relaxed border-l-2 border-violet-300/50">
          {guide}
        </p>
      )}
    </div>
  )
}
