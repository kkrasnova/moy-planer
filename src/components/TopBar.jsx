import { NavLink } from 'react-router-dom'
import { Sparkles, Bot } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useStore } from '../store/useStore'
import { useAICompanionOptional } from '../context/AICompanionContext'

export default function TopBar() {
  const data = useStore()
  const companion = useAICompanionOptional()
  const level = data.level || 1
  const profile = data.profile || {}
  const today = format(new Date(), 'EEEE, d MMMM', { locale: ru })

  return (
    <header className="topbar">
      <div className="topbar-inner topbar-inner-minimal">
        <NavLink to="/" className="topbar-brand" aria-label="На главную">
          <span className="topbar-brand-mark">
            <Sparkles size={16} color="#fff" strokeWidth={2.2} />
          </span>
          <span className="topbar-brand-text font-display">Мой планер</span>
        </NavLink>

        <p className="topbar-date hidden md:block">{today}</p>

        {companion && (
          <button type="button" onClick={() => companion.setOpen(true)} className="topbar-ai-btn hidden sm:flex" aria-label="AI помощник">
            <Bot size={18} />
          </button>
        )}

        <div className="topbar-profile" title={`Уровень ${level}`}>
          <span className="topbar-profile-avatar">{profile.avatar || '✨'}</span>
          <span className="topbar-profile-level">{level}</span>
        </div>
      </div>
    </header>
  )
}
