export default function Card({ children, className = '', hover = false, padding = 'p-5', variant = 'default' }) {
  return (
    <div className={`card card-${variant} ${padding} ${hover ? 'card-interactive' : ''} ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`card-header ${className}`}>
      <div className="min-w-0">
        {subtitle && <p className="card-header-sub">{subtitle}</p>}
        {title && <h3 className="card-header-title font-display">{title}</h3>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
