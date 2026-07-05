import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { X, Sparkles, Check, Lock, Crown, Zap, Star, Heart } from 'lucide-react'

const FEATURES_FREE = [
  '✅ Дашборд и трекеры привычек',
  '✅ Планировщик недели и месяца',
  '✅ Задачи и канбан',
  '✅ Трекеры воды, сна, настроения',
  '✅ Идеи, мысли, дневник',
  '✅ Финансы (базовый)',
  '✅ Фокус/Помодоро',
]

const FEATURES_PREMIUM = [
  { icon: '🌈', text: 'Колесо баланса жизни — уникальная визуализация' },
  { icon: '❤️', text: 'Трекер любви и отношений с языками любви' },
  { icon: '💼', text: 'Карьерный компас — навыки, победы, нетворкинг' },
  { icon: '🎓', text: 'Учёба — таймер, флеш-карточки, экзамены' },
  { icon: '🧠', text: 'Деньги & Мышление — антиимпульс-блокер' },
  { icon: '📊', text: 'Расширенная статистика и heatmap' },
  { icon: '🏆', text: 'XP система, уровни, достижения' },
  { icon: '🎨', text: 'Кастомные темы оформления' },
  { icon: '📤', text: 'Экспорт данных в PDF/Excel' },
  { icon: '🔔', text: 'Умные напоминания и инсайты' },
  { icon: '🤖', text: 'AI Coach — планы из целей' },
  { icon: '📊', text: 'AI-анализ недели' },
  { icon: '♾️', text: 'Безлимитные записи и история' },
]

const PLANS = [
  {
    id: 'monthly',
    label: 'Месяц',
    price: '299',
    period: '/мес',
    badge: null,
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    id: 'yearly',
    label: 'Год',
    price: '1990',
    period: '/год',
    badge: '🔥 Выгоднее на 60%',
    gradient: 'from-amber-400 to-orange-500',
    perMonth: '166',
  },
  {
    id: 'lifetime',
    label: 'Навсегда',
    price: '4990',
    period: ' разово',
    badge: '💎 Вечный доступ',
    gradient: 'from-cyan-500 to-blue-500',
  },
]

export default function PremiumModal({ onClose }) {
  const data = useStore()
  const [plan, setPlan] = useState('yearly')
  const [activated, setActivated] = useState(false)

  const activate = () => {
    update({ isPremium: true, premiumPlan: plan, premiumActivatedAt: new Date().toISOString() })
    setActivated(true)
    setTimeout(onClose, 1800)
  }

  if (activated) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
        <div className="glass rounded-3xl p-10 max-w-sm text-center animate-bounce-in">
          <div className="text-6xl mb-4 animate-float">👑</div>
          <h3 className="text-white font-bold text-2xl mb-2 gradient-text">Premium активирован!</h3>
          <p className="text-white/50 text-sm">Все функции разблокированы. Наслаждайся!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="glass rounded-3xl w-full max-w-lg overflow-y-auto max-h-[90vh] animate-scale-in"
        onClick={e => e.stopPropagation()}
        style={{ background: 'rgba(10,9,20,0.95)', border: '1px solid rgba(139,92,246,0.3)' }}>

        {/* Header */}
        <div className="p-6 border-b border-white/8 relative overflow-hidden">
          <div className="absolute inset-0 aurora-bg opacity-40" />
          <button onClick={onClose} className="absolute top-4 right-4 text-white/30 hover:text-white/70 transition-colors z-10">
            <X size={20} />
          </button>
          <div className="relative text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg animate-float">
              👑
            </div>
            <h2 className="text-white font-bold text-2xl">Планер Premium</h2>
            <p className="text-white/50 text-sm mt-1">Разблокируй весь потенциал своей жизни</p>
          </div>
        </div>

        {/* Features */}
        <div className="p-5">
          <div className="grid grid-cols-2 gap-2 mb-5">
            {FEATURES_PREMIUM.map((f, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl animate-fade-up"
                style={{ background: 'rgba(255,255,255,0.03)', animationDelay: `${i * 0.03}s` }}>
                <span className="text-lg shrink-0">{f.icon}</span>
                <p className="text-white/60 text-xs leading-snug">{f.text}</p>
              </div>
            ))}
          </div>

          {/* Plans */}
          <div className="space-y-2.5 mb-5">
            {PLANS.map(p => (
              <button key={p.id} onClick={() => setPlan(p.id)}
                className={`w-full p-4 rounded-2xl text-left transition-all relative overflow-hidden ${
                  plan === p.id ? 'ring-2 ring-purple-400' : 'hover:ring-1 hover:ring-white/20'
                }`}
                style={{ background: plan === p.id ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.04)' }}>
                {p.badge && (
                  <span className="absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24' }}>
                    {p.badge}
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                    plan === p.id ? 'border-purple-400 bg-purple-500' : 'border-white/30'
                  }`}>
                    {plan === p.id && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{p.label}</p>
                    {p.perMonth && <p className="text-white/35 text-xs">{p.perMonth} ₽/мес при оплате за год</p>}
                  </div>
                  <div className="ml-auto text-right">
                    <span className={`font-bold text-lg bg-gradient-to-r ${p.gradient} bg-clip-text text-transparent`}>
                      {p.price} ₽
                    </span>
                    <span className="text-white/35 text-xs">{p.period}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* CTA */}
          <button onClick={activate}
            className="w-full py-4 rounded-2xl text-white font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899, #f97316)', boxShadow: '0 0 30px rgba(139,92,246,0.4)' }}>
            <Crown size={18} className="inline mr-2" />
            Активировать Premium ✨
          </button>
          <p className="text-center text-white/20 text-xs mt-3">
            🔒 Безопасная оплата · Отмена в любой момент · 7 дней гарантия
          </p>
        </div>
      </div>
    </div>
  )
}
