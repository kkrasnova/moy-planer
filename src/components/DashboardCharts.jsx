import { useState } from 'react'
import { format, startOfWeek, addDays, isToday, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns'
import { ru } from 'date-fns/locale'

// Brand chart colours
const C_TASKS = '#3285FF'
const C_HABITS = '#FD5700'
const C_ACCENT = '#C8E1FE'

const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

/* Catmull-Rom -> bezier smoothing */
function smoothPath(pts) {
  if (pts.length < 2) return ''
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
  }
  return d
}

/* ============ WEEKLY ACTIVITY (smooth area, 2 series) ============ */
export function WeeklyActivityChart({ data }) {
  const [hover, setHover] = useState(null)
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const series = days.map(day => {
    const key = format(day, 'yyyy-MM-dd')
    const tasks = (data.weeklyTasks?.[key] || []).filter(t => t.done).length
    const habits = ((data.habitLogs || {})[key] || []).length
    return { key, day, tasks, habits }
  })

  const W = 340, H = 158
  const padL = 10, padR = 10, padT = 14, padB = 24
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const maxV = Math.max(3, ...series.map(s => Math.max(s.tasks, s.habits)))
  const x = i => padL + (i * plotW) / (series.length - 1)
  const y = v => padT + plotH * (1 - v / maxV)

  const tPts = series.map((s, i) => ({ x: x(i), y: y(s.tasks) }))
  const hPts = series.map((s, i) => ({ x: x(i), y: y(s.habits) }))
  const areaOf = pts => `${smoothPath(pts)} L ${pts[pts.length - 1].x} ${padT + plotH} L ${pts[0].x} ${padT + plotH} Z`

  return (
    <div className="glass rounded-2xl p-4 text-white/50">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-white font-semibold text-base">Активность недели</h3>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: C_TASKS }} />Задачи</span>
          <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: C_HABITS }} />Привычки</span>
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="График активности за неделю">
          <defs>
            <linearGradient id="gTasks" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C_TASKS} stopOpacity="0.28" />
              <stop offset="100%" stopColor={C_TASKS} stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="gHabits" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C_HABITS} stopOpacity="0.28" />
              <stop offset="100%" stopColor={C_HABITS} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* baseline */}
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />

          {/* areas + lines */}
          <path d={areaOf(hPts)} fill="url(#gHabits)" />
          <path d={areaOf(tPts)} fill="url(#gTasks)" />
          <path d={smoothPath(hPts)} fill="none" stroke={C_HABITS} strokeWidth="2.5" strokeLinecap="round" />
          <path d={smoothPath(tPts)} fill="none" stroke={C_TASKS} strokeWidth="2.5" strokeLinecap="round" />

          {/* hover guide */}
          {hover !== null && (
            <line x1={x(hover)} y1={padT} x2={x(hover)} y2={padT + plotH} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="3 3" />
          )}

          {/* end / hover dots */}
          {series.map((s, i) => (
            <g key={s.key}>
              {(hover === i || i === series.length - 1) && <>
                <circle cx={x(i)} cy={y(s.habits)} r={hover === i ? 5 : 3.5} fill={C_HABITS} stroke="var(--app-bg)" strokeWidth="1.5" />
                <circle cx={x(i)} cy={y(s.tasks)} r={hover === i ? 5 : 3.5} fill={C_TASKS} stroke="var(--app-bg)" strokeWidth="1.5" />
              </>}
            </g>
          ))}

          {/* day labels */}
          {series.map((s, i) => (
            <text key={s.key} x={x(i)} y={H - 7} textAnchor="middle" fontSize="10"
              fill="currentColor" fillOpacity={isToday(s.day) ? 1 : 0.55} fontWeight={isToday(s.day) ? 700 : 400}>
              {WD[i]}
            </text>
          ))}

          {/* hotspots */}
          {series.map((s, i) => (
            <rect key={s.key} x={x(i) - plotW / 14} y={padT} width={plotW / 7} height={plotH}
              fill="transparent" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <title>{`${format(s.day, 'EEEE', { locale: ru })}: задачи ${s.tasks}, привычки ${s.habits}`}</title>
            </rect>
          ))}
        </svg>

        {hover !== null && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 glass-strong rounded-lg px-3 py-1.5 text-xs pointer-events-none whitespace-nowrap"
            style={{ boxShadow: '0 4px 14px rgba(0,0,0,0.15)' }}>
            <span className="text-white/60 font-semibold">{format(series[hover].day, 'EE, d MMM', { locale: ru })}</span>
            <span className="ml-2" style={{ color: C_TASKS }}>● {series[hover].tasks}</span>
            <span className="ml-1.5" style={{ color: C_HABITS }}>● {series[hover].habits}</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* ============ PROGRESS RINGS (3 donuts for today) ============ */
function Ring({ pct, color, label, value }) {
  const r = 26, C = 2 * Math.PI * r
  const off = C * (1 - Math.min(1, pct))
  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width="72" height="72" viewBox="0 0 72 72" className="text-white/50">
        <circle cx="36" cy="36" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="7" />
        <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={off} transform="rotate(-90 36 36)"
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.4,0,.2,1)' }} />
        <text x="36" y="40" textAnchor="middle" fontSize="16" fontWeight="700" fill="currentColor" fillOpacity="0.95">
          {Math.round(pct * 100)}<tspan fontSize="9">%</tspan>
        </text>
      </svg>
      <p className="text-white/70 text-xs font-semibold">{label}</p>
      <p className="text-white/40 text-[11px] -mt-1">{value}</p>
    </div>
  )
}

export function ProgressRings({ data }) {
  const key = format(new Date(), 'yyyy-MM-dd')
  const plan = data.weeklyTasks?.[key] || []
  const planDone = plan.filter(t => t.done).length
  const habits = (data.habits || [])
  const habitsDone = ((data.habitLogs || {})[key] || []).length
  const glasses = (data.waterLog || {})[key] || 0
  const goal = data.waterGoal || 8

  return (
    <div className="glass rounded-2xl p-4">
      <h3 className="text-white font-semibold text-base mb-3">Прогресс дня</h3>
      <div className="flex items-start justify-around">
        <Ring pct={plan.length ? planDone / plan.length : 0} color={C_TASKS} label="Задачи" value={`${planDone}/${plan.length}`} />
        <Ring pct={habits.length ? habitsDone / habits.length : 0} color={C_HABITS} label="Привычки" value={`${habitsDone}/${habits.length}`} />
        <Ring pct={goal ? glasses / goal : 0} color={C_ACCENT} label="Вода" value={`${glasses}/${goal}`} />
      </div>
    </div>
  )
}

/* ============ HABIT HEATMAP (month calendar) ============ */
function limeShade(t) {
  if (t <= 0) return 'rgba(50,133,255,0.06)'
  if (t <= 0.34) return 'rgba(200,225,254,0.9)'
  if (t <= 0.67) return 'rgba(50,133,255,0.45)'
  return '#3285FF'
}

export function HabitHeatmap({ data, onDayClick }) {
  const now = new Date()
  const first = startOfMonth(now)
  const last = endOfMonth(now)
  const daysInMonth = eachDayOfInterval({ start: first, end: last })
  const lead = (getDay(first) + 6) % 7 // Mon-based blank cells before day 1
  const totalHabits = Math.max(1, (data.habits || []).length)

  const cells = [
    ...Array.from({ length: lead }, (_, i) => ({ blank: true, id: `b${i}` })),
    ...daysInMonth.map(d => {
      const key = format(d, 'yyyy-MM-dd')
      const count = ((data.habitLogs || {})[key] || []).length
      return { d, key, count, t: count / totalHabits }
    }),
  ]

  return (
    <div className="glass rounded-2xl p-4 text-white/50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold text-base">Привычки в {format(now, 'LLLL', { locale: ru })}</h3>
        <div className="flex items-center gap-1 text-[11px] text-white/40">
          меньше
          <i className="w-3 h-3 rounded-[3px] inline-block" style={{ background: limeShade(0) }} />
          <i className="w-3 h-3 rounded-[3px] inline-block" style={{ background: limeShade(0.3) }} />
          <i className="w-3 h-3 rounded-[3px] inline-block" style={{ background: limeShade(0.6) }} />
          <i className="w-3 h-3 rounded-[3px] inline-block" style={{ background: limeShade(1) }} />
          больше
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {WD.map(w => <div key={w} className="text-center text-[10px] text-white/35 font-semibold">{w}</div>)}
        {cells.map(c => c.blank ? <div key={c.id} /> : (
          <button
            key={c.key}
            type="button"
            onClick={() => onDayClick?.(c.d)}
            className={`aspect-square rounded-[6px] flex items-center justify-center text-[10px] font-medium transition-transform hover:scale-110 cursor-pointer ${isToday(c.d) ? 'ring-2' : ''}`}
            style={{ background: limeShade(c.t), color: c.t > 0.67 ? '#fff' : 'rgba(15,23,42,0.7)', '--tw-ring-color': C_TASKS }}
            title={`${format(c.d, 'd MMMM', { locale: ru })}: ${c.count} привычек — нажми для деталей`}
          >
            {format(c.d, 'd')}
          </button>
        ))}
      </div>
    </div>
  )
}
