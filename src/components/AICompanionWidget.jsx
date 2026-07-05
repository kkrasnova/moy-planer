import { useAICompanion, useAICompanionOptional } from '../context/AICompanionContext'
import { MessageCircle, X, Send, Sparkles, Bot } from 'lucide-react'

function renderText(text) {
  return text.split('\n').map((line, i) => (
    <span key={i}>
      {line.split(/(\*\*.*?\*\*)/g).map((part, j) =>
        part.startsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part
      )}
      {i < text.split('\n').length - 1 && <br />}
    </span>
  ))
}

export default function AICompanionWidget() {
  const {
    open, setOpen, input, setInput, typing, sendMessage, messages,
    scrollRef, quickPrompts,
  } = useAICompanion()

  return (
    <>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="ai-fab" aria-label="AI помощник">
          <Bot size={24} />
        </button>
      )}

      {open && (
        <div className="ai-panel">
          <div className="ai-panel-header">
            <div className="flex items-center gap-2">
              <span className="ai-panel-avatar"><Sparkles size={16} /></span>
              <div>
                <p className="ai-panel-title">AI Life OS</p>
                <p className="ai-panel-sub">рядом каждый день · спроси когда угодно</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="ai-panel-close"><X size={18} /></button>
          </div>

          <div className="ai-panel-messages" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="ai-msg ai-msg-bot">
                <p>Привет! Я твой AI-директор. Знаю твои задачи, цель и настроение. Спрашивай каждые 5 минут — «что делать?», «как это сделать?», «я устала».</p>
              </div>
            )}
            {messages.map(m => (
              <div key={m.id} className={`ai-msg ${m.role === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}`}>
                {renderText(m.text)}
              </div>
            ))}
            {typing && (
              <div className="ai-msg ai-msg-bot ai-typing">
                <span /><span /><span />
              </div>
            )}
          </div>

          <div className="ai-panel-chips">
            {quickPrompts.map(p => (
              <button key={p} type="button" onClick={() => sendMessage(p)} className="ai-chip">{p}</button>
            ))}
          </div>

          <form className="ai-panel-input" onSubmit={e => { e.preventDefault(); sendMessage(input) }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Спроси что угодно..."
            />
            <button type="submit" disabled={!input.trim() || typing} aria-label="Отправить">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  )
}

export function AICompanionTeaser() {
  const companion = useAICompanionOptional()
  if (!companion?.nudge) return null
  const { nudge, setOpen, sendMessage } = companion

  return (
    <div className="glass-md rounded-2xl p-4 border border-violet-400/20 flex gap-3 items-start">
      <MessageCircle size={20} className="text-violet-500 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-ink leading-relaxed">{nudge.text}</p>
        <div className="flex flex-wrap gap-2 mt-2">
          {nudge.prompts.map(p => (
            <button key={p} type="button" onClick={() => { setOpen(true); sendMessage(p) }}
              className="text-xs px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-700 hover:bg-violet-500/25">
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
