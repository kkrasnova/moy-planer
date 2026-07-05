import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { generatePlan, applyPlan } from '../lib/aiCoach'
import PageHeader from '../components/PageHeader'
import { Plus, Trash2, Sparkles, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

const MAP_CATEGORIES = [
  { key: 'car', emoji: '🚗', label: 'Машина' },
  { key: 'home', emoji: '🏠', label: 'Квартира' },
  { key: 'travel', emoji: '✈️', label: 'Путешествия' },
  { key: 'business', emoji: '💼', label: 'Бизнес' },
  { key: 'goal', emoji: '🎯', label: 'Цель' },
]

export default function DreamMap() {
  const data = useStore()
  const items = data.dreamMapItems || []
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ title: '', category: 'goal', emoji: '🎯' })
  const [planning, setPlanning] = useState(null)

  const add = () => {
    if (!form.title.trim()) return
    const cat = MAP_CATEGORIES.find(c => c.key === form.category)
    update({
      dreamMapItems: [...items, {
        id: Date.now(),
        title: form.title.trim(),
        category: form.category,
        emoji: cat?.emoji || form.emoji,
        createdAt: new Date().toISOString(),
      }],
    })
    setForm({ title: '', category: 'goal', emoji: '🎯' })
    setAdding(false)
  }

  const remove = (id) => update({ dreamMapItems: items.filter(i => i.id !== id) })

  const buildPlan = (item) => {
    const plan = generatePlan(item.title)
    setPlanning({ item, plan })
  }

  const applyItemPlan = () => {
    if (!planning?.plan) return
    update(applyPlan(planning.plan, data))
    setPlanning(null)
  }

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader kicker="визуальная карта" title="Карта мечты" emoji="🗺️" subtitle="AI превращает мечты в план"
        action={(
          <button onClick={() => setAdding(true)} className="flex items-center gap-2 bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-medium">
            <Plus size={16} /> Добавить
          </button>
        )}
      />

      {adding && (
        <div className="glass-md rounded-2xl p-5 space-y-3">
          <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Купить квартиру, поездка в Японию..." autoFocus
            className="w-full bg-white/10 rounded-xl px-3 py-2.5 text-white border border-white/20 text-sm" />
          <div className="flex flex-wrap gap-2">
            {MAP_CATEGORIES.map(c => (
              <button key={c.key} onClick={() => setForm(f => ({ ...f, category: c.key, emoji: c.emoji }))}
                className={`px-3 py-1.5 rounded-xl text-sm ${form.category === c.key ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white/50'}`}>
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={add} className="flex-1 bg-indigo-500 text-white py-2 rounded-xl text-sm">На карту</button>
            <button onClick={() => setAdding(false)} className="flex-1 glass text-white/60 py-2 rounded-xl text-sm">Отмена</button>
          </div>
        </div>
      )}

      <div className="glass-md rounded-3xl p-6 min-h-[280px] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #6366f1 0%, transparent 50%), radial-gradient(circle at 80% 70%, #ec4899 0%, transparent 50%)' }} />
        {items.length === 0 ? (
          <div className="relative z-10 text-center py-16">
            <MapPin size={32} className="mx-auto text-white/30 mb-3" />
            <p className="text-white/50">Добавь мечты на карту</p>
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {items.map((item, i) => (
              <div key={item.id}
                className="glass rounded-2xl p-4 hover:scale-105 transition-transform cursor-default"
                style={{ transform: `rotate(${(i % 3 - 1) * 2}deg)` }}>
                <span className="text-3xl">{item.emoji}</span>
                <p className="text-white font-medium text-sm mt-2">{item.title}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => buildPlan(item)} className="text-xs text-indigo-400 flex items-center gap-1 hover:underline">
                    <Sparkles size={12} /> AI-план
                  </button>
                  <button onClick={() => remove(item.id)} className="text-white/20 hover:text-red-400 ml-auto"><Trash2 size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {planning && (
        <div className="glass-md rounded-2xl p-5 space-y-3 animate-fade-up">
          <p className="text-white font-bold">План для: {planning.item.title}</p>
          {planning.plan.goals.map((g, i) => (
            <p key={i} className="text-white/70 text-sm">{i + 1}. {g.title}</p>
          ))}
          <button onClick={applyItemPlan} className="w-full bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-medium">Применить план</button>
          <button onClick={() => setPlanning(null)} className="w-full glass text-white/60 py-2 rounded-xl text-sm">Отмена</button>
        </div>
      )}

      <p className="text-center text-white/30 text-xs">
        Или открой <Link to="/ai-coach" className="text-indigo-400 hover:underline">AI Coach</Link> для детального плана
      </p>
    </div>
  )
}
