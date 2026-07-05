import { NavLink, useLocation } from 'react-router-dom'
import { LayoutGrid, Plus, LayoutDashboard, CheckSquare, Flame, CalendarDays, CalendarRange } from 'lucide-react'

const LEFT_TABS = [
  { to: '/', icon: LayoutDashboard, label: 'Главная' },
  { to: '/tasks', icon: CheckSquare, label: 'Задачи' },
  { to: '/habits', icon: Flame, label: 'Привычки' },
]

export default function BottomBar({ onQuickAdd }) {
  const location = useLocation()

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/'
    return location.pathname.startsWith(to)
  }

  return (
    <nav className="bottombar" aria-label="Нижняя навигация">
      <div className="bottombar-inner">
        {LEFT_TABS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={`bottombar-tab ${isActive(to) ? 'bottombar-tab-active' : ''}`}
          >
            <Icon size={21} strokeWidth={isActive(to) ? 2.4 : 2} />
            <span>{label}</span>
          </NavLink>
        ))}

        <button type="button" className="bottombar-fab" onClick={onQuickAdd} aria-label="Быстрые действия">
          <Plus size={24} strokeWidth={2.5} />
        </button>

        <NavLink
          to="/week"
          className={`bottombar-tab ${isActive('/week') ? 'bottombar-tab-active' : ''}`}
        >
          <CalendarDays size={21} strokeWidth={isActive('/week') ? 2.4 : 2} />
          <span>Неделя</span>
        </NavLink>

        <NavLink
          to="/month"
          className={`bottombar-tab bottombar-tab-desktop ${isActive('/month') ? 'bottombar-tab-active' : ''}`}
        >
          <CalendarRange size={21} strokeWidth={isActive('/month') ? 2.4 : 2} />
          <span>Месяц</span>
        </NavLink>

        <NavLink
          to="/explore"
          className={`bottombar-tab ${location.pathname === '/explore' ? 'bottombar-tab-active' : ''}`}
        >
          <LayoutGrid size={21} strokeWidth={location.pathname === '/explore' ? 2.4 : 2} />
          <span>Ещё</span>
        </NavLink>
      </div>
    </nav>
  )
}
