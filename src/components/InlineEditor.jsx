import { useState } from 'react'
import { Check, X } from 'lucide-react'

// Reusable inline edit form for list items across the planner.
// Renders a textarea plus optional emoji / tag pickers and Save / Cancel buttons.
// onSave receives { text, emoji, tag }.
export default function InlineEditor({
  initialText = '',
  emojis,
  initialEmoji,
  tags,
  initialTag,
  onSave,
  onCancel,
  rows = 3,
  placeholder = '',
}) {
  const [text, setText] = useState(initialText)
  const [emoji, setEmoji] = useState(initialEmoji)
  const [tag, setTag] = useState(initialTag)

  const save = () => {
    if (!text.trim()) return
    onSave({ text: text.trim(), emoji, tag })
  }

  return (
    <div className="space-y-3">
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        rows={rows}
        autoFocus
        placeholder={placeholder}
        className="w-full bg-white/5 rounded-xl p-3 text-white placeholder-white/30 resize-none text-sm border border-white/10 leading-relaxed"
      />
      {emojis && (
        <div className="flex gap-1 flex-wrap">
          {emojis.map(m => (
            <button key={m} onClick={() => setEmoji(m)}
              className={`text-lg rounded-lg p-1 transition-transform ${emoji === m ? 'scale-125 bg-white/10' : 'opacity-40 hover:opacity-80'}`}>
              {m}
            </button>
          ))}
        </div>
      )}
      {tags && (
        <div className="flex gap-2 flex-wrap">
          {tags.map(t => (
            <button key={t} onClick={() => setTag(t)}
              className={`px-3 py-1 rounded-xl text-xs transition-colors ${tag === t ? 'bg-purple-400/30 text-purple-200 border border-purple-400/40' : 'glass text-white/40 hover:text-white/70'}`}>
              {t}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={save}
          className="flex-1 bg-purple-500 text-white py-2 rounded-xl text-sm font-medium hover:bg-purple-600 transition-colors flex items-center justify-center gap-1">
          <Check size={15} /> Сохранить
        </button>
        <button onClick={onCancel}
          className="flex-1 glass text-white/60 py-2 rounded-xl text-sm hover:text-white transition-colors flex items-center justify-center gap-1">
          <X size={15} /> Отмена
        </button>
      </div>
    </div>
  )
}
