import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import {
  generateDailyBriefing,
  answerQuestion,
  getQuickPrompts,
  getProactiveNudge,
  buildContext,
  getTomorrowPreview,
} from '../lib/aiCompanion'

const AICompanionContext = createContext(null)

export function AICompanionProvider({ children }) {
  const data = useStore()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef(null)
  const todayKey = format(new Date(), 'yyyy-MM-dd')

  const messages = data.aiChatMessages || []
  const briefSent = (data.aiDailyBriefs || {})[todayKey]

  const appendMessage = useCallback((role, text) => {
    const msg = { id: Date.now(), role, text, time: new Date().toISOString() }
    update(d => ({ aiChatMessages: [...(d.aiChatMessages || []), msg].slice(-100) }))
    return msg
  }, [])

  const sendMessage = useCallback((text) => {
    const trimmed = text?.trim()
    if (!trimmed) return

    appendMessage('user', trimmed)
    setTyping(true)
    setInput('')

    setTimeout(() => {
      let reply = answerQuestion(trimmed, data)
      if (/завтра/i.test(trimmed.toLowerCase())) {
        reply = getTomorrowPreview(data)
      }
      appendMessage('assistant', reply)
      setTyping(false)
    }, 350 + Math.random() * 400)
  }, [data, appendMessage])

  const ensureDailyBrief = useCallback(() => {
    if (briefSent) return
    const briefing = generateDailyBriefing(data)
    appendMessage('assistant', briefing)
    update(d => ({ aiDailyBriefs: { ...(d.aiDailyBriefs || {}), [todayKey]: true } }))
  }, [briefSent, data, todayKey, appendMessage])

  useEffect(() => {
    if (open && messages.length === 0) {
      ensureDailyBrief()
    }
  }, [open])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, typing, open])

  const ctx = buildContext(data)
  const quickPrompts = getQuickPrompts(ctx)
  const nudge = getProactiveNudge(data)

  return (
    <AICompanionContext.Provider value={{
      open, setOpen, input, setInput, typing, sendMessage, messages, scrollRef,
      quickPrompts, nudge, ctx, ensureDailyBrief,
    }}>
      {children}
    </AICompanionContext.Provider>
  )
}

export function useAICompanion() {
  const c = useContext(AICompanionContext)
  if (!c) throw new Error('useAICompanion needs AICompanionProvider')
  return c
}

export function useAICompanionOptional() {
  return useContext(AICompanionContext)
}
