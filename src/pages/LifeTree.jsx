import { useStore } from '../store/useStore'
import { computeTreeGrowth, TREE_AREAS, STAGE_EMOJI } from '../lib/lifeTree'
import PageHeader from '../components/PageHeader'
import { Link } from 'react-router-dom'

export default function LifeTree() {
  const data = useStore()
  const { growth, total, level, stage } = computeTreeGrowth(data)
  const maxGrowth = Math.max(...Object.values(growth), 1)

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader kicker={`Уровень ${level}`} title="Дерево жизни" emoji={STAGE_EMOJI[stage]} subtitle="растёт с каждой задачей" />

      <div className="glass-md rounded-3xl p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-sky-500/10 to-emerald-500/10" />
        <p className="text-8xl mb-4 animate-float relative z-10">{STAGE_EMOJI[stage]}</p>
        <p className="text-white font-bold text-xl relative z-10">
          {stage === 'seed' && 'Семечко мечты'}
          {stage === 'sprout' && 'Первые ростки'}
          {stage === 'sapling' && 'Молодое дерево'}
          {stage === 'tree' && 'Крепкое дерево'}
          {stage === 'bloom' && 'Цветущее дерево'}
        </p>
        <p className="text-white/40 text-sm mt-2 relative z-10">{total} очков роста</p>
        <div className="h-2 bg-white/10 rounded-full mt-4 max-w-xs mx-auto relative z-10">
          <div className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full transition-all" style={{ width: `${(total % 50) / 50 * 100}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {TREE_AREAS.map(area => {
          const g = growth[area.key] || 0
          const pct = Math.min(100, (g / maxGrowth) * 100)
          return (
            <div key={area.key} className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{area.emoji}</span>
                <span className="text-white/80 text-sm font-medium">{area.label}</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: area.color }} />
              </div>
              <p className="text-white/30 text-xs mt-1">{Math.round(g)} XP</p>
            </div>
          )
        })}
      </div>

      <div className="glass rounded-2xl p-4 text-center">
        <p className="text-white/50 text-sm">Выполняй задачи, привычки и мечты — дерево растёт</p>
        <div className="flex justify-center gap-3 mt-3">
          <Link to="/tasks" className="text-xs text-purple-400 hover:underline">Задачи →</Link>
          <Link to="/habits" className="text-xs text-orange-400 hover:underline">Привычки →</Link>
          <Link to="/dreams" className="text-xs text-amber-400 hover:underline">Мечты →</Link>
        </div>
      </div>
    </div>
  )
}
