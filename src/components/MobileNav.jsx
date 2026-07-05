import { NavLink, useLocation } from 'react-router-dom'
import { LayoutGrid } from 'lucide-react'
import { MOBILE_TABS } from '../lib/navConfig'

export default function MobileNav() {
  const location = useLocation()

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/'
    return location.pathname.startsWith(to)
  }

  return (
    <nav className="mobile-tabbar lg:hidden" aria-label="Быстрая навигация">
      {MOBILE_TABS.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={`mobile-tab ${isActive(to) ? 'mobile-tab-active' : ''}`}
        >
          <Icon size={20} strokeWidth={isActive(to) ? 2.4 : 2} />
          <span>{label}</span>
        </NavLink>
      ))}
      <NavLink
        to="/explore"
        className={`mobile-tab ${location.pathname === '/explore' ? 'mobile-tab-active' : ''}`}
      >
        <LayoutGrid size={20} strokeWidth={location.pathname === '/explore' ? 2.4 : 2} />
        <span>Ещё</span>
      </NavLink>
    </nav>
  )
}
