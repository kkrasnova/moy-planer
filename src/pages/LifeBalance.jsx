import { useState, useRef, useEffect } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { TrendingUp, RefreshCw, ChevronRight, Star } from 'lucide-react'

const AREAS = [
  { key: 'health', label: 'Здоровье', emoji: '💪', color: '#22c55e', desc: 'Физическое и ментальное здоровье' },
  { key: 'love', label: 'Любовь', emoji: '❤️', color: '#f43f5e', desc: 'Отношения, романтика, близость' },
  { key: 'family', label: 'Семья', emoji: '👨‍👩‍👧', color: '#f97316', desc: 'Связь с близкими' },
  { key: 'friends', label: 'Друзья', emoji: '🤝', color: '#eab308', desc: 'Социальная жизнь' },
  { key: 'career', label: 'Карьера', emoji: '💼', color: '#3b82f6', desc: 'Работа, рост, доход' },
  { key: 'money', label: 'Финансы', emoji: '💰', color: '#10b981', desc: 'Финансовая стабильность' },
  { key: 'growth', label: 'Развитие', emoji: '🌱', color: '#8b5cf6', desc: 'Обучение, цели, хобби' },
  { key: 'fun', label: 'Радость', emoji: '✨', color: '#ec4899', desc: 'Отдых, удовольствие, игра' },
]

const ADVICE = {
  health: ['Добавь 30 минут прогулки в день', 'Ложись спать до полуночи', 'Пей воду — 8 стаканов', 'Попробуй медитацию утром'],
  love: ['Запланируй свидание в эту неделю', 'Скажи партнёру что-то тёплое', 'Устройте телефон-детокс вечером вместе', 'Узнай язык любви партнёра'],
  family: ['Позвони маме / папе сегодня', 'Устрой семейный ужин без гаджетов', 'Поделись планами на будущее с близкими'],
  friends: ['Напиши другу, с которым давно не говорил(а)', 'Предложи сходить куда-то вместе', 'Будь искренна — друзья ценят открытость'],
  career: ['Определи главный фокус на эту неделю', 'Попроси фидбек у коллеги', 'Изучи один новый навык за месяц'],
  money: ['Записывай расходы каждый день', 'Отложи 10% от дохода', 'Найди 3 ненужные подписки и отмени их'],
  growth: ['Читай 10 страниц в день', 'Слушай подкасты во время поездок', 'Запишись на новый курс'],
  fun: ['Сделай что-то только ради удовольствия', 'Позволь себе ничего не делать иногда', 'Найди новое хобби'],
}

function WheelChart({ scores }) {
  const size = 280
  const cx = size / 2
  const cy = size / 2
  const maxR = 110
  const n = AREAS.length

  const points = AREAS.map((area, i) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2
    const score = scores[area.key] || 0
    const r = (score / 10) * maxR
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), fullX: cx + maxR * Math.cos(angle), fullY: cy + maxR * Math.sin(angle), angle, area }
  })

  const polygon = points.map(p => `${p.x},${p.y}`).join(' ')

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-2xl">
      {/* Background rings */}
      {[2, 4, 6, 8, 10].map(v => {
        const ringPoints = AREAS.map((_, i) => {
          const angle = (i / n) * 2 * Math.PI - Math.PI / 2
          const r = (v / 10) * maxR
          return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`
        }).join(' ')
        return (
          <polygon key={v} points={ringPoints} fill="none"
            stroke={v === 10 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)'}
            strokeWidth={v === 10 ? 1.5 : 1} />
        )
      })}

      {/* Axis lines */}
      {points.map((p, i) => (
        <line key={i} x1={cx} y1={cy} x2={p.fullX} y2={p.fullY}
          stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
      ))}

      {/* Filled area */}
      <polygon points={polygon}
        fill="rgba(139,92,246,0.18)"
        stroke="rgba(139,92,246,0.6)"
        strokeWidth={2}
        strokeLinejoin="round"
        style={{ filter: 'drop-shadow(0 0 12px rgba(139,92,246,0.4))' }} />

      {/* Points */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={5}
          fill={AREAS[i].color}
          stroke="rgba(0,0,0,0.5)"
          strokeWidth={1.5}
          style={{ filter: `drop-shadow(0 0 6px ${AREAS[i].color}80)` }} />
      ))}

      {/* Labels */}
      {points.map((p, i) => {
        const labelR = maxR + 22
        const angle = (i / n) * 2 * Math.PI - Math.PI / 2
        const lx = cx + labelR * Math.cos(angle)
        const ly = cy + labelR * Math.sin(angle)
        return (
          <g key={`label-${i}`}>
            <text x={lx} y={ly - 7} textAnchor="middle" fill="rgba(255,255,255,0.5)"
              fontSize={10} fontWeight="500">{AREAS[i].emoji}</text>
            <text x={lx} y={ly + 5} textAnchor="middle" fill="rgba(255,255,255,0.4)"
              fontSize={8.5}>{AREAS[i].label}</text>
          </g>
        )
      })}

      {/* Center score */}
      <circle cx={cx} cy={cy} r={18} fill="rgba(139,92,246,0.25)" stroke="rgba(139,92,246,0.4)" strokeWidth={1.5} />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="white" fontSize={11} fontWeight="700">
        {(Object.values(scores).reduce((s, v) => s + v, 0) / n).toFixed(1)}
      </text>
    </svg>
  )
}

export default function LifeBalance() {
  const data = useStore()
  const [editingArea, setEditingArea] = useState(null)

  const balanceLogs = data.balanceLogs || []
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayLog = balanceLogs.find(l => l.date === today) || { scores: {} }
  const scores = todayLog.scores || {}

  const prevLog = balanceLogs.filter(l => l.date < today).sort((a, b) => b.date.localeCompare(a.date))[0]

  const setScore = (key, val) => {
    const newScores = { ...scores, [key]: val }
    const existing = balanceLogs.filter(l => l.date !== today)
    update({ balanceLogs: [...existing, { date: today, scores: newScores }] })
  }

  const totalScore = Object.values(scores).reduce((s, v) => s + v, 0)
  const avgScore = AREAS.length > 0 ? (totalScore / AREAS.length).toFixed(1) : 0
  const lowestArea = AREAS.filter(a => scores[a.key] !== undefined).sort((a, b) => (scores[a.key] || 0) - (scores[b.key] || 0))[0]
  const highestArea = AREAS.filter(a => scores[a.key] !== undefined).sort((a, b) => (scores[b.key] || 0) - (scores[a.key] || 0))[0]

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <PageHeader title="Колесо баланса" emoji="⚖️" subtitle="все сферы жизни" />
        <div className="text-right">
          <p className="text-white font-bold text-2xl gradient-text">{avgScore}</p>
          <p className="text-white/30 text-xs">средний балл</p>
        </div>
      </div>

      {/* Wheel */}
      <div className="flex justify-center mb-5">
        <div className="glass rounded-3xl p-4" style={{ background: 'rgba(10,9,20,0.6)' }}>
          <WheelChart scores={scores} />
        </div>
      </div>

      {/* Insights */}
      {lowestArea && highestArea && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="glass rounded-2xl p-4" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.1), rgba(249,115,22,0.07))' }}>
            <p className="text-white/40 text-xs mb-1">Нужна работа</p>
            <p className="text-white font-semibold">{lowestArea.emoji} {lowestArea.label}</p>
            <p className="text-red-400 font-bold text-lg">{scores[lowestArea.key] || 0}/10</p>
          </div>
          <div className="glass rounded-2xl p-4" style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(16,185,129,0.07))' }}>
            <p className="text-white/40 text-xs mb-1">Сильная сторона</p>
            <p className="text-white font-semibold">{highestArea.emoji} {highestArea.label}</p>
            <p className="text-green-400 font-bold text-lg">{scores[highestArea.key] || 0}/10</p>
          </div>
        </div>
      )}

      {/* Sliders */}
      <div className="space-y-3">
        {AREAS.map((area, idx) => {
          const val = scores[area.key] || 0
          const prevVal = prevLog?.scores?.[area.key] || null
          const diff = prevVal !== null ? val - prevVal : null
          const advice = ADVICE[area.key][Math.floor(Math.random() * ADVICE[area.key].length)]
          return (
            <div key={area.key}
              className={`glass rounded-2xl p-4 animate-fade-up cursor-pointer transition-all ${editingArea === area.key ? 'ring-1' : ''}`}
              style={{ animationDelay: `${idx * 0.04}s`, '--tw-ring-color': area.color + '60' }}
              onClick={() => setEditingArea(editingArea === area.key ? null : area.key)}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{ background: area.color + '25', border: `1px solid ${area.color}40` }}>
                  {area.emoji}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium text-sm">{area.label}</p>
                    {diff !== null && diff !== 0 && (
                      <span className={`text-xs font-medium ${diff > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {diff > 0 ? '+' : ''}{diff}
                      </span>
                    )}
                  </div>
                  <p className="text-white/30 text-xs">{area.desc}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-xl" style={{ color: area.color }}>{val}</p>
                  <p className="text-white/25 text-xs">/ 10</p>
                </div>
              </div>

              <div className="h-2.5 bg-white/6 rounded-full overflow-hidden mb-2">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${val * 10}%`, background: `linear-gradient(90deg, ${area.color}88, ${area.color})`, boxShadow: val > 0 ? `0 0 8px ${area.color}60` : 'none' }} />
              </div>

              {editingArea === area.key && (
                <div className="animate-scale-in mt-3">
                  <input type="range" min={0} max={10} step={1} value={val}
                    onChange={e => setScore(area.key, Number(e.target.value))}
                    className="w-full h-3 rounded-full mb-3"
                    style={{ accentColor: area.color }}
                    onClick={e => e.stopPropagation()} />
                  <div className="flex items-start gap-2 p-3 rounded-xl"
                    style={{ background: area.color + '12', border: `1px solid ${area.color}25` }}>
                    <span className="text-lg shrink-0">💡</span>
                    <p className="text-white/60 text-xs leading-relaxed">{advice}</p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* History */}
      {balanceLogs.length > 1 && (
        <div className="glass rounded-2xl p-4 mt-5">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">История проверок</p>
          <div className="space-y-2">
            {balanceLogs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(log => {
              const avg = (Object.values(log.scores).reduce((s, v) => s + v, 0) / AREAS.length).toFixed(1)
              return (
                <div key={log.date} className="flex items-center justify-between py-1">
                  <span className="text-white/40 text-sm">{format(new Date(log.date + 'T00:00'), 'd MMM yyyy', { locale: ru })}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-white/8 rounded-full overflow-hidden">
                      <div className="progress-bar h-full" style={{ width: `${(avg / 10) * 100}%` }} />
                    </div>
                    <span className="text-white/60 font-bold text-sm w-8 text-right">{avg}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
