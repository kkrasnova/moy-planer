import { NavLink, useLocation } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { NAV_SECTIONS } from '../lib/navConfig'

const SECTION_ACCENTS = {
  ai: 'from-violet-100/70 to-purple-50/80',
  main: 'from-blue-100/80 to-sky-50',
  plan: 'from-sky-100/70 to-indigo-50/80',
  track: 'from-orange-100/60 to-peach-100/70',
  grow: 'from-violet-100/60 to-purple-50/70',
  special: 'from-pink-100/60 to-rose-50/70',
  finance: 'from-emerald-100/60 to-teal-50/70',
  creative: 'from-amber-100/60 to-yellow-50/70',
}

export default function Explore() {
  const location = useLocation()

  return (
    <div className="animate-fade-in pb-4">
      <PageHeader
        kicker="все разделы"
        title="Открыть"
        emoji="✨"
        subtitle="Выбери раздел — каждый со своим пространством для записей и трекинга"
      />

      <div className="space-y-8">
        {NAV_SECTIONS.map(section => (
          <section key={section.id}>
            <h2 className="explore-section-title font-display">{section.label}</h2>
            <div className="explore-grid">
              {section.items.map(item => {
                const Icon = item.icon
                const active = item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to)
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`explore-tile bg-gradient-to-br ${SECTION_ACCENTS[section.id] || 'from-brand-sky/40 to-white'} ${active ? 'explore-tile-active' : ''}`}
                  >
                    <span className="explore-tile-icon">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="explore-tile-label">{item.label}</span>
                  </NavLink>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
