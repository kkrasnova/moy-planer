const variants = {
  primary: 'btn btn-primary',
  secondary: 'btn btn-secondary',
  ghost: 'btn btn-ghost',
  orange: 'btn btn-orange',
}

export default function Button({
  children,
  variant = 'primary',
  className = '',
  icon: Icon,
  ...props
}) {
  return (
    <button className={`${variants[variant] || variants.primary} ${className}`} {...props}>
      {Icon && <Icon size={16} strokeWidth={2.2} />}
      {children}
    </button>
  )
}
