import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Search, ChevronDown, Sparkles, X, LayoutGrid } from 'lucide-react'
import { useStore } from '../store/useStore'
import { format } from 'date-fns'
import { NAV_SECTIONS, QUICK_LINKS } from '../lib/navConfig'

const COLLAPSE_KEY = 'mp_nav_sections'

function loadCollapsed() {
  try {
    const raw = localStorage.getItem(COLLAPSE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return Object.fromEntries(NAV_SECTIONS.map(s => [s.id, !s.defaultOpen]))
}

function LogoMark() {
  return (
    <div className="logo-mark">
      <Sparkles size={18} color="#fff" strokeWidth={2.2} />
    </div>
  )
}

export default function Sidebar({ mobile, onClose }) {
  const data = useStore()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState(loadCollapsed)

  const today = format(new Date(), 'yyyy-MM-dd')
  const habitsToday = (data.habits || []).filter(h => ((data.habitLogs || {})[today] || []).includes(h.id)).length
  const totalHabits = (data.habits || []).length
  const level = data.level || 1
  const xp = data.xp || 0
  const xpForNext = level * 100
  const profile = data.profile || {}
  const habitPct = totalHabits ? (habitsToday / totalHabits) * 100 : 0
  const q = query.trim().toLowerCase()

  useEffect(() => {
    if (!mobile) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobile, onClose])

  useEffect(() => {
    try { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(collapsed)) } catch {}
  }, [collapsed])

  const toggleSection = (id) => {
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const filteredSections = q
    ? NAV_SECTIONS.map(section => ({
        ...section,
        items: section.items.filter(item => item.label.toLowerCase().includes(q)),
      })).filter(section => section.items.length > 0)
    : NAV_SECTIONS

  const showQuick = !q

  return (
    <aside className={`sidebar-aside ${mobile ? 'sidebar-aside-mobile' : ''}`}>
      <div className="sidebar-panel">
        <div className="sidebar-brand">
          <div className="flex items-center gap-3">
            <LogoMark />
            <div className="min-w-0 flex-1">
              <p className="sidebar-brand-kicker">Планер</p>
              <h1 className="sidebar-brand-title">{profile.name || 'Мой планер'}</h1>
            </div>
            {mobile && (
              <button type="button" onClick={onClose} className="sidebar-close" aria-label="Закрыть меню">
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="sidebar-profile">
          <div className="flex items-center gap-3 mb-3">
            <div className="sidebar-avatar">{profile.avatar || '✨'}</div>
            <div>
              <span className="sidebar-level-badge">{level}</span>
              <span className="text-xs font-semibold text-secondary ml-2">уровень</span>
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <div className="sidebar-progress-label"><span>XP</span><span>{xp % xpForNext}/{xpForNext}</span></div>
              <div className="sidebar-progress-track"><div className="xp-bar h-full" style={{ width: `${(xp % xpForNext) / xpForNext * 100}%` }} /></div>
            </div>
            {totalHabits > 0 && (
              <div>
                <div className="sidebar-progress-label"><span>Привычки</span><span>{habitsToday}/{totalHabits}</span></div>
                <div className="sidebar-progress-track"><div className="progress-bar h-full" style={{ width: `${habitPct}%` }} /></div>
              </div>
            )}
          </div>
        </div>

        <div className="sidebar-search-wrap">
          <Search size={16} className="sidebar-search-icon" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Найти раздел..."
            className="sidebar-search"
            aria-label="Поиск по разделам"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="sidebar-search-clear" aria-label="Очистить">
              <X size={14} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {showQuick && (
            <div className="mb-3">
              <p className="sidebar-section">Быстрый доступ</p>
              <div className="sidebar-quick-grid">
                {QUICK_LINKS.map(({ to, icon: Icon, label }) => {
                  const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
                  return (
                    <NavLink key={to} to={to} end={to === '/'} onClick={onClose}
                      className={`sidebar-quick-chip ${active ? 'sidebar-quick-chip-active' : ''}`}>
                      <Icon size={15} strokeWidth={2.2} />
                      <span>{label}</span>
                    </NavLink>
                  )
                })}
              </div>
            </div>
          )}

          {filteredSections.map(section => {
            const isOpen = q ? true : !collapsed[section.id]
            return (
              <div key={section.id} className="sidebar-group">
                <button
                  type="button"
                  className="sidebar-group-toggle"
                  onClick={() => !q && toggleSection(section.id)}
                  aria-expanded={isOpen}
                >
                  <span>{section.label}</span>
                  {!q && (
                    <ChevronDown size={14} className={`sidebar-chevron ${isOpen ? 'sidebar-chevron-open' : ''}`} />
                  )}
                </button>
                {isOpen && (
                  <div className="sidebar-group-items">
                    {section.items.map(({ to, icon: Icon, label }) => (
                      <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        onClick={onClose}
                        className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                      >
                        <span className="sidebar-icon"><Icon size={17} strokeWidth={2} /></span>
                        <span className="truncate">{label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          {q && filteredSections.length === 0 && (
            <p className="sidebar-empty">Ничего не найдено</p>
          )}
        </nav>

        <div className="sidebar-footer">
          <NavLink to="/explore" onClick={onClose} className="sidebar-footer-link">
            <LayoutGrid size={16} />
            Все разделы
          </NavLink>
        </div>
      </div>

      {mobile && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
    </aside>
  )
}
