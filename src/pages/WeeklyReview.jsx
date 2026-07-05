import { useMemo } from 'react'
import { useStore, update } from '../store/useStore'
import { generateWeeklyReport } from '../lib/weeklyAnalysis'
import PageHeader from '../components/PageHeader'
import { Calendar, TrendingUp, Moon, Zap, Target, Sparkles } from 'lucide-react'

export default function WeeklyReview() {
  const data = useStore()
  const report = useMemo(() => generateWeeklyReport(data), [data])

  const saveReport = () => {
    const existing = (data.weeklyReports || []).filter(r => r.weekKey !== report.weekKey)
    update({ weeklyReports: [...existing, report] })
  }

  const pastReports = (data.weeklyReports || []).slice(-4).reverse()

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader kicker={report.weekLabel} title="AI-анализ недели" emoji="📊" subtitle="каждое воскресенье" />

      <div className="glass-md rounded-2xl p-6 space-y-5" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))' }}>
        <p className="text-white/80 text-lg leading-relaxed">
          Ты выполнила <strong className="text-white">{report.tasksDone}</strong> задач
          {report.tasksTotal > 0 && <> из {report.tasksTotal}</>}.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div className="glass rounded-xl p-3">
            <Target size={16} className="text-green-400 mb-1" />
            <p className="text-white font-bold text-xl">{report.tasksDone}</p>
            <p className="text-white/40 text-xs">задач</p>
          </div>
          <div className="glass rounded-xl p-3">
            <Zap size={16} className="text-yellow-400 mb-1" />
            <p className="text-white font-bold text-xl">{report.focusMinutes}</p>
            <p className="text-white/40 text-xs">мин фокуса</p>
          </div>
          <div className="glass rounded-xl p-3">
            <TrendingUp size={16} className="text-orange-400 mb-1" />
            <p className="text-white font-bold text-xl">{report.habitsDone}</p>
            <p className="text-white/40 text-xs">привычек</p>
          </div>
          <div className="glass rounded-xl p-3">
            <Moon size={16} className="text-blue-400 mb-1" />
            <p className="text-white font-bold text-xl">
              {report.sleepChange !== null ? `${report.sleepChange > 0 ? '+' : ''}${report.sleepChange}%` : '—'}
            </p>
            <p className="text-white/40 text-xs">сон</p>
          </div>
        </div>

        {report.bestDay && (
          <p className="text-white/60 text-sm flex items-center gap-2">
            <Calendar size={14} /> Лучший день недели — <strong className="text-white capitalize">{report.bestDay.label}</strong>
          </p>
        )}

        {report.topCategory && report.topCategory.count > 0 && (
          <p className="text-white/60 text-sm">
            Больше всего времени ушло на <strong className="text-white">{report.topCategory.name}</strong> ({report.topCategory.count} задач)
          </p>
        )}

        {report.avgMood && (
          <p className="text-white/60 text-sm">Среднее настроение: {report.avgMood}/5</p>
        )}

        <div className="space-y-2 pt-2 border-t border-white/10">
          {report.insights.map((ins, i) => (
            <p key={i} className="text-white/70 text-sm flex items-start gap-2">
              <Sparkles size={14} className="text-purple-400 shrink-0 mt-0.5" /> {ins}
            </p>
          ))}
        </div>

        <button onClick={saveReport} className="w-full bg-purple-500 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-purple-600 transition-colors">
          Сохранить отчёт
        </button>
      </div>

      {pastReports.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <p className="text-white/40 text-xs uppercase mb-3">Прошлые недели</p>
          {pastReports.map(r => (
            <div key={r.weekKey} className="py-2 border-b border-white/5 last:border-0 text-sm text-white/60">
              {r.weekLabel}: {r.tasksDone} задач, {r.focusMinutes} мин фокуса
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
