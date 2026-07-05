import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Droplets, CheckSquare, Flame, Zap, X } from 'lucide-react'
import { format } from 'date-fns'
import { useStore, update } from '../store/useStore'

const QuickActions = forwardRef(function QuickActions({ menuOnly = false }, ref) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const data = useStore()
  const today = format(new Date(), 'yyyy-MM-dd')

  useImperativeHandle(ref, () => ({
    toggle: () => setOpen(v => !v),
    close: () => setOpen(false),
  }))

  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const addWater = () => {
    const goal = data.waterGoal || 8
    const logs = data.waterLog || {}
    update({ waterLog: { ...logs, [today]: Math.min(goal, (logs[today] || 0) + 1) } })
    setOpen(false)
  }

  const actions = [
    { icon: CheckSquare, label: 'Задача', to: '/tasks', color: '#5B9DFF' },
    { icon: Flame, label: 'Привычки', to: '/habits', color: '#FF7A45' },
    { icon: Droplets, label: '+ Вода', onClick: addWater, color: '#8BC4FF' },
    { icon: Zap, label: 'Фокус', to: '/focus', color: '#4285F4' },
  ]

  return (
    <div className={`quick-actions ${menuOnly ? 'quick-actions-menu-only' : ''}`} ref={rootRef}>
      {open && (
        <div className="quick-actions-menu" role="menu">
          {actions.map(({ icon: Icon, label, to, onClick, color }) => {
            const inner = (
              <>
                <span className="quick-actions-icon" style={{ background: color }}>
                  <Icon size={16} color="#fff" strokeWidth={2.2} />
                </span>
                {label}
              </>
            )
            if (to) {
              return (
                <Link key={label} to={to} className="quick-actions-item" onClick={() => setOpen(false)} role="menuitem">
                  {inner}
                </Link>
              )
            }
            return (
              <button key={label} type="button" className="quick-actions-item" onClick={onClick} role="menuitem">
                {inner}
              </button>
            )
          })}
        </div>
      )}

      <button
        type="button"
        className="quick-actions-fab"
        onClick={() => setOpen(v => !v)}
        aria-label={open ? 'Закрыть быстрые действия' : 'Быстрые действия'}
        aria-expanded={open}
      >
        {open ? <X size={22} strokeWidth={2.5} /> : <Plus size={22} strokeWidth={2.5} />}
      </button>
    </div>
  )
})

export default QuickActions
