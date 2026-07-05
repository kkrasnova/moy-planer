export default function PageHeader({ title, kicker, subtitle, emoji, action }) {
  return (
    <div className="page-header">
      <div className="min-w-0 flex-1">
        {kicker && <p className="page-kicker">{kicker}</p>}
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="page-title font-display">
            {title}
            {emoji && <span className="page-emoji" aria-hidden="true">{emoji}</span>}
          </h1>
        </div>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {action && <div className="page-header-action shrink-0">{action}</div>}
    </div>
  )
}
