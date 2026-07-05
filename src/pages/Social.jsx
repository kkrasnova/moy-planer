import { useStore } from '../store/useStore'
import PageHeader from '../components/PageHeader'
import { Trophy, Users, Flame } from 'lucide-react'

export default function Social() {
  const data = useStore()
  const myXp = data.xp || 0
  const myLevel = data.level || 1
  const friends = data.friends || []

  const leaderboard = [
    { id: 'me', name: data.profile?.name || 'Ты', avatar: data.profile?.avatar || '🌸', xp: myXp, level: myLevel, isMe: true },
    ...friends,
  ].sort((a, b) => b.xp - a.xp)

  const maxXp = Math.max(...leaderboard.map(u => u.xp), 1)

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader kicker="соревнования" title="Друзья" emoji="👥" subtitle="лидерборд и челленджи" />

      <div className="glass-md rounded-2xl p-5">
        <p className="text-white/40 text-xs uppercase mb-4 flex items-center gap-2"><Trophy size={14} /> Лидерборд XP</p>
        <div className="space-y-3">
          {leaderboard.map((u, i) => (
            <div key={u.id} className={`flex items-center gap-3 p-3 rounded-xl ${u.isMe ? 'bg-purple-500/20 border border-purple-400/30' : 'bg-white/5'}`}>
              <span className="text-white/40 font-bold w-6 text-center">{i + 1}</span>
              <span className="text-2xl">{u.avatar}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm">{u.name} {u.isMe && '(ты)'}</p>
                <div className="h-1.5 bg-white/10 rounded-full mt-1.5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full" style={{ width: `${(u.xp / maxXp) * 100}%` }} />
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-white font-bold text-sm">{u.xp} XP</p>
                <p className="text-white/30 text-xs">ур. {u.level}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl p-5">
        <p className="text-white/40 text-xs uppercase mb-3 flex items-center gap-2"><Users size={14} /> Совместные челленджи</p>
        <div className="space-y-3">
          {[
            { title: '30 дней привычек', members: 3, progress: 45 },
            { title: '10000 шагов в день', members: 2, progress: 72 },
          ].map((c, i) => (
            <div key={i} className="p-3 rounded-xl bg-white/5">
              <div className="flex justify-between items-center mb-2">
                <p className="text-white/80 text-sm font-medium">{c.title}</p>
                <span className="text-white/30 text-xs">{c.members} друзей</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${c.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="text-white/25 text-xs mt-4 text-center">Полная синхронизация с друзьями — скоро</p>
      </div>

      <div className="glass rounded-2xl p-4 flex items-center gap-3">
        <Flame className="text-orange-400" size={24} />
        <div>
          <p className="text-white/80 text-sm font-medium">Пригласи друга</p>
          <p className="text-white/40 text-xs">Соревнуйтесь в челленджах и делитесь прогрессом</p>
        </div>
      </div>
    </div>
  )
}
