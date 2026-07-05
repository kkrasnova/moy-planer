import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format, differenceInHours } from 'date-fns'
import { ru } from 'date-fns/locale'
import { DollarSign, Plus, Trash2, Clock, TrendingUp, Shield, AlertCircle, CheckCircle, Lightbulb, Pencil, Check, X } from 'lucide-react'

const MONEY_BELIEFS = [
  { emoji: '💰', belief: 'Деньги — это инструмент, а не цель' },
  { emoji: '🌱', belief: 'Я умею зарабатывать и сохранять' },
  { emoji: '🎯', belief: 'Я достойна финансового изобилия' },
  { emoji: '🔑', belief: 'Мои навыки имеют высокую ценность' },
  { emoji: '📈', belief: 'Деньги работают на меня' },
  { emoji: '🤝', belief: 'Богатство = возможность помогать другим' },
]

const SPENDING_TRIGGERS = [
  { emoji: '😰', label: 'Стресс', key: 'stress' },
  { emoji: '😔', label: 'Грусть', key: 'sadness' },
  { emoji: '😴', label: 'Скука', key: 'boredom' },
  { emoji: '🎉', label: 'Праздник', key: 'celebration' },
  { emoji: '😡', label: 'Злость', key: 'anger' },
  { emoji: '😍', label: 'Влечение', key: 'lust' },
]

const MONEY_GOALS = [
  { emoji: '🚨', label: 'Подушка безопасности', months: 6 },
  { emoji: '✈️', label: 'Фонд путешествий', months: null },
  { emoji: '🏠', label: 'На квартиру / ипотека', months: null },
  { emoji: '📚', label: 'На обучение', months: null },
  { emoji: '👗', label: 'Капсульный гардероб', months: null },
  { emoji: '💊', label: 'Здоровье и уход', months: null },
]

export default function MoneyMindset() {
  const data = useStore()
  const [tab, setTab] = useState('impulse')
  const [itemName, setItemName] = useState('')
  const [itemPrice, setItemPrice] = useState('')
  const [itemCategory, setItemCategory] = useState('')
  const [trigger, setTrigger] = useState(null)
  const [goalName, setGoalName] = useState('')
  const [goalAmount, setGoalAmount] = useState('')
  const [goalSaved, setGoalSaved] = useState('')
  const [journalText, setJournalText] = useState('')

  const impulseList = data.impulseList || []
  const savingsGoals = data.savingsGoals || []
  const moneyJournal = data.moneyJournal || []
  const triggerLog = data.triggerLog || []

  const addImpulse = () => {
    if (!itemName.trim()) return
    const item = {
      id: Date.now(),
      name: itemName.trim(),
      price: Number(itemPrice) || null,
      category: itemCategory.trim(),
      trigger,
      addedAt: new Date().toISOString(),
      status: 'waiting', // waiting / bought / skipped
    }
    update({ impulseList: [...impulseList, item] })
    setItemName(''); setItemPrice(''); setItemCategory(''); setTrigger(null)
  }

  const updateImpulseStatus = (id, status) => {
    update({ impulseList: impulseList.map(i => i.id === id ? { ...i, status, resolvedAt: new Date().toISOString() } : i) })
  }

  const addGoal = () => {
    if (!goalName.trim() || !goalAmount) return
    update({ savingsGoals: [...savingsGoals, { id: Date.now(), name: goalName.trim(), target: Number(goalAmount), saved: Number(goalSaved) || 0, createdAt: new Date().toISOString() }] })
    setGoalName(''); setGoalAmount(''); setGoalSaved('')
  }

  const addToSavings = (id, amount) => {
    update({ savingsGoals: savingsGoals.map(g => g.id === id ? { ...g, saved: Math.min(g.target, g.saved + amount) } : g) })
  }

  const addMoneyJournal = () => {
    if (!journalText.trim()) return
    update({ moneyJournal: [...moneyJournal, { id: Date.now(), text: journalText.trim(), date: new Date().toISOString() }] })
    setJournalText('')
  }

  // Editing state
  const [editImpulseId, setEditImpulseId] = useState(null)
  const [editImpulse, setEditImpulse] = useState({ name: '', price: '', category: '' })
  const startEditImpulse = (i) => { setEditImpulseId(i.id); setEditImpulse({ name: i.name, price: i.price ? String(i.price) : '', category: i.category || '' }) }
  const saveImpulse = () => {
    if (!editImpulse.name.trim()) return
    update({ impulseList: impulseList.map(i => i.id === editImpulseId ? { ...i, name: editImpulse.name.trim(), price: Number(editImpulse.price) || null, category: editImpulse.category.trim() } : i) })
    setEditImpulseId(null)
  }
  const removeImpulse = (id) => update({ impulseList: impulseList.filter(i => i.id !== id) })

  const [editGoalId, setEditGoalId] = useState(null)
  const [editGoal, setEditGoal] = useState({ name: '', target: '', saved: '' })
  const startEditGoal = (g) => { setEditGoalId(g.id); setEditGoal({ name: g.name, target: String(g.target), saved: String(g.saved) }) }
  const saveGoal = () => {
    if (!editGoal.name.trim() || !editGoal.target) return
    update({ savingsGoals: savingsGoals.map(g => g.id === editGoalId ? { ...g, name: editGoal.name.trim(), target: Number(editGoal.target), saved: Number(editGoal.saved) || 0 } : g) })
    setEditGoalId(null)
  }

  const [editJournalId, setEditJournalId] = useState(null)
  const [editJournalText, setEditJournalText] = useState('')
  const startEditJournal = (j) => { setEditJournalId(j.id); setEditJournalText(j.text) }
  const saveJournal = () => {
    if (!editJournalText.trim()) return
    update({ moneyJournal: moneyJournal.map(j => j.id === editJournalId ? { ...j, text: editJournalText.trim() } : j) })
    setEditJournalId(null)
  }
  const removeJournal = (id) => update({ moneyJournal: moneyJournal.filter(j => j.id !== id) })

  const waiting = impulseList.filter(i => i.status === 'waiting')
  const resolved = impulseList.filter(i => i.status !== 'waiting')
  const savedTotal = resolved.filter(i => i.status === 'skipped').reduce((s, i) => s + (i.price || 0), 0)

  const TABS = [
    { id: 'impulse', label: '🛑 Антиимпульс' },
    { id: 'goals', label: '🎯 Накопления' },
    { id: 'mindset', label: '🧠 Мышление' },
    { id: 'triggers', label: '⚡ Триггеры' },
  ]

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <PageHeader title="Деньги" emoji="💸" subtitle="здоровые отношения с деньгами" />
        {savedTotal > 0 && (
          <div className="text-right glass rounded-xl px-3 py-2">
            <p className="text-green-400 font-bold">{savedTotal.toLocaleString()} ₽</p>
            <p className="text-white/30 text-xs">сэкономила</p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
              tab === t.id ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40' : 'glass text-white/40 hover:text-white/70'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Impulse blocker */}
      {tab === 'impulse' && (
        <div className="animate-fade-in">
          {/* Rule banner */}
          <div className="glass rounded-2xl p-4 mb-4" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.1), rgba(249,115,22,0.07))' }}>
            <div className="flex items-start gap-3">
              <div className="text-2xl shrink-0">⏰</div>
              <div>
                <p className="text-white font-semibold text-sm">Правило 24 часов</p>
                <p className="text-white/50 text-xs leading-relaxed mt-0.5">
                  Прежде чем купить что-то незапланированное — подожди 24 часа. Добавь сюда и посмотри, нужно ли тебе это завтра.
                </p>
              </div>
            </div>
          </div>

          {/* Add form */}
          <div className="glass rounded-2xl p-4 mb-4 neon-border">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Хочу купить... подожди!</p>
            <input value={itemName} onChange={e => setItemName(e.target.value)}
              placeholder="Что хочу купить?"
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-2" />
            <div className="flex gap-2 mb-3">
              <input type="number" value={itemPrice} onChange={e => setItemPrice(e.target.value)}
                placeholder="Цена (₽)"
                className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25" />
              <input value={itemCategory} onChange={e => setItemCategory(e.target.value)}
                placeholder="Категория"
                className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25" />
            </div>
            <p className="text-white/35 text-xs mb-2">Почему хочу купить сейчас?</p>
            <div className="flex gap-2 flex-wrap mb-3">
              {SPENDING_TRIGGERS.map(t => (
                <button key={t.key} onClick={() => setTrigger(trigger === t.key ? null : t.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs transition-all flex items-center gap-1 ${
                    trigger === t.key ? 'bg-orange-500/25 text-orange-300 ring-1 ring-orange-400/30' : 'glass text-white/40 hover:text-white/70'
                  }`}>
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
            <button onClick={addImpulse} disabled={!itemName.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-[1.02] transition-all">
              🛑 Добавить в список ожидания
            </button>
          </div>

          {/* Waiting list */}
          {waiting.length > 0 && (
            <div className="mb-4">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Ждут 24 часа ({waiting.length})</p>
              <div className="space-y-2.5">
                {waiting.map((item, idx) => {
                  const hoursAgo = differenceInHours(new Date(), new Date(item.addedAt))
                  const ready = hoursAgo >= 24
                  const t = SPENDING_TRIGGERS.find(x => x.key === item.trigger)
                  return (
                    <div key={item.id} className="glass rounded-2xl p-4 animate-fade-up group"
                      style={{ animationDelay: `${idx * 0.04}s` }}>
                      {editImpulseId === item.id ? (
                        <div className="space-y-2">
                          <input value={editImpulse.name} onChange={e => setEditImpulse(f => ({ ...f, name: e.target.value }))} placeholder="Что хочу купить?" autoFocus
                            className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
                          <div className="flex gap-2">
                            <input type="number" value={editImpulse.price} onChange={e => setEditImpulse(f => ({ ...f, price: e.target.value }))} placeholder="Цена (₽)"
                              className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
                            <input value={editImpulse.category} onChange={e => setEditImpulse(f => ({ ...f, category: e.target.value }))} placeholder="Категория"
                              className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
                          </div>
                          <div className="flex gap-2">
                            <button onClick={saveImpulse} className="flex-1 py-2 bg-orange-500/80 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                            <button onClick={() => setEditImpulseId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                          </div>
                        </div>
                      ) : (
                      <>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <p className="text-white font-medium text-sm">{item.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {item.price && <span className="text-white/50 text-xs">{item.price.toLocaleString()} ₽</span>}
                            {item.category && <span className="text-white/30 text-xs">{item.category}</span>}
                            {t && <span className="text-orange-400/60 text-xs">{t.emoji} {t.label}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                            ready ? 'bg-green-500/20 text-green-300' : 'bg-orange-500/20 text-orange-300'
                          }`}>
                            <Clock size={10} />
                            {ready ? 'Готово!' : `${hoursAgo}ч/${24}ч`}
                          </div>
                          <button onClick={() => startEditImpulse(item)} className="text-white/15 hover:text-purple-400 transition-colors opacity-0 group-hover:opacity-100">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => removeImpulse(item.id)} className="text-white/15 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => updateImpulseStatus(item.id, 'skipped')}
                          className="flex-1 py-2 rounded-xl bg-green-500/15 text-green-300 text-xs hover:bg-green-500/25 transition-colors">
                          <Shield size={12} className="inline mr-1" /> Не куплю!
                        </button>
                        <button onClick={() => updateImpulseStatus(item.id, 'bought')}
                          className="flex-1 py-2 rounded-xl bg-white/8 text-white/40 text-xs hover:bg-white/14 transition-colors">
                          Купила
                        </button>
                      </div>
                      </>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Saved money counter */}
          {savedTotal > 0 && (
            <div className="glass rounded-2xl p-4 text-center" style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.08))' }}>
              <p className="text-5xl mb-2 animate-float">💚</p>
              <p className="text-white font-bold text-2xl text-green-400">{savedTotal.toLocaleString()} ₽</p>
              <p className="text-white/40 text-sm">сэкономлено благодаря правилу 24 часов!</p>
            </div>
          )}
        </div>
      )}

      {/* Savings goals */}
      {tab === 'goals' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Новая цель накопления</p>
            <div className="flex gap-2 flex-wrap mb-3">
              {MONEY_GOALS.map(g => (
                <button key={g.label} onClick={() => setGoalName(g.emoji + ' ' + g.label)}
                  className="px-2.5 py-1 rounded-full text-xs glass text-white/40 hover:text-white/70 transition-all hover:scale-105">
                  {g.emoji} {g.label}
                </button>
              ))}
            </div>
            <input value={goalName} onChange={e => setGoalName(e.target.value)}
              placeholder="Название цели..."
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-2" />
            <div className="flex gap-2 mb-3">
              <input type="number" value={goalAmount} onChange={e => setGoalAmount(e.target.value)}
                placeholder="Целевая сумма (₽)"
                className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25" />
              <input type="number" value={goalSaved} onChange={e => setGoalSaved(e.target.value)}
                placeholder="Уже есть (₽)"
                className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25" />
            </div>
            <button onClick={addGoal} disabled={!goalName.trim() || !goalAmount}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-[1.02] transition-all">
              Создать цель
            </button>
          </div>

          <div className="space-y-3">
            {savingsGoals.map((g, idx) => {
              const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0
              const remaining = g.target - g.saved
              return (
                <div key={g.id} className="glass rounded-2xl p-4 animate-fade-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                  {editGoalId === g.id ? (
                    <div className="space-y-2 mb-1">
                      <input value={editGoal.name} onChange={e => setEditGoal(f => ({ ...f, name: e.target.value }))} placeholder="Название цели..." autoFocus
                        className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
                      <div className="flex gap-2">
                        <input type="number" value={editGoal.target} onChange={e => setEditGoal(f => ({ ...f, target: e.target.value }))} placeholder="Цель (₽)"
                          className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
                        <input type="number" value={editGoal.saved} onChange={e => setEditGoal(f => ({ ...f, saved: e.target.value }))} placeholder="Есть (₽)"
                          className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={saveGoal} className="flex-1 py-2 bg-emerald-500/80 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                        <button onClick={() => setEditGoalId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                      </div>
                    </div>
                  ) : (
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-white font-semibold text-sm">{g.name}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400 font-bold text-sm">{Math.round(pct)}%</span>
                      <button onClick={() => startEditGoal(g)} className="text-white/15 hover:text-purple-400 transition-colors">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => update({ savingsGoals: savingsGoals.filter(x => x.id !== g.id) })}
                        className="text-white/15 hover:text-red-400 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  )}
                  <div className="h-3 bg-white/8 rounded-full overflow-hidden mb-2">
                    <div className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${pct}%`, background: pct >= 100 ? 'linear-gradient(90deg, #22c55e, #10b981)' : 'linear-gradient(90deg, #8b5cf6, #10b981)' }} />
                  </div>
                  <div className="flex justify-between text-xs text-white/40 mb-3">
                    <span>{g.saved.toLocaleString()} ₽</span>
                    <span>{g.target.toLocaleString()} ₽</span>
                  </div>
                  {pct < 100 && (
                    <div className="flex gap-2">
                      {[100, 500, 1000].map(amt => (
                        <button key={amt} onClick={() => addToSavings(g.id, amt)}
                          className="flex-1 py-1.5 glass rounded-lg text-emerald-300 text-xs hover:bg-emerald-500/15 transition-colors">
                          +{amt}₽
                        </button>
                      ))}
                    </div>
                  )}
                  {pct >= 100 && (
                    <div className="text-center py-2 text-green-400 text-sm font-medium">🎉 Цель достигнута!</div>
                  )}
                </div>
              )
            })}
            {savingsGoals.length === 0 && (
              <div className="glass rounded-2xl p-10 text-center">
                <p className="text-4xl mb-2">🐷</p>
                <p className="text-white/40 text-sm">Создай цели для накоплений</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mindset */}
      {tab === 'mindset' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.07))' }}>
            <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Убеждения о деньгах</p>
            <div className="space-y-2.5">
              {MONEY_BELIEFS.map((b, i) => (
                <div key={i} className="flex items-center gap-3 py-1 animate-fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
                  <span className="text-xl shrink-0">{b.emoji}</span>
                  <p className="text-white/65 text-sm">{b.belief}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-4 mb-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Дневник денег</p>
            <p className="text-white/30 text-xs mb-3">Как ты себя чувствуешь в связи с деньгами сегодня?</p>
            <textarea value={journalText} onChange={e => setJournalText(e.target.value)}
              placeholder="Мои мысли о деньгах сегодня... Что беспокоит? Чем доволен(а)?"
              rows={3}
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 resize-none mb-3" />
            <button onClick={addMoneyJournal} disabled={!journalText.trim()}
              className="w-full py-2 bg-emerald-500/25 text-emerald-300 rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-emerald-500/35 transition-colors">
              Записать
            </button>
          </div>

          <div className="space-y-2.5">
            {moneyJournal.slice().reverse().slice(0, 10).map((j, idx) => (
              <div key={j.id} className="glass rounded-xl p-3 animate-fade-up group" style={{ animationDelay: `${idx * 0.04}s` }}>
                {editJournalId === j.id ? (
                  <div className="space-y-2">
                    <textarea value={editJournalText} onChange={e => setEditJournalText(e.target.value)} rows={3} autoFocus
                      className="w-full bg-white/6 border border-white/10 rounded-lg px-3 py-2 text-white text-sm resize-none" />
                    <div className="flex gap-2">
                      <button onClick={saveJournal} className="flex-1 py-1.5 bg-emerald-500/80 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                      <button onClick={() => setEditJournalId(null)} className="flex-1 py-1.5 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <p className="text-white/55 text-sm">{j.text}</p>
                      <p className="text-white/25 text-xs mt-1">{format(new Date(j.date), 'd MMM', { locale: ru })}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEditJournal(j)} className="text-white/15 hover:text-purple-400 transition-colors"><Pencil size={12} /></button>
                      <button onClick={() => removeJournal(j.id)} className="text-white/15 hover:text-red-400 transition-colors"><Trash2 size={12} /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Triggers */}
      {tab === 'triggers' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4" style={{ background: 'rgba(249,115,22,0.06)' }}>
            <p className="text-white font-semibold text-sm mb-1">⚡ Что заставляет тратить импульсивно?</p>
            <p className="text-white/40 text-xs leading-relaxed">Понимание своих триггеров — первый шаг к осознанным тратам</p>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {SPENDING_TRIGGERS.map(t => {
              const count = impulseList.filter(i => i.trigger === t.key).length
              const skipped = impulseList.filter(i => i.trigger === t.key && i.status === 'skipped').length
              return (
                <div key={t.key} className="glass rounded-2xl p-4 text-center">
                  <div className="text-3xl mb-2">{t.emoji}</div>
                  <p className="text-white/60 text-sm font-medium">{t.label}</p>
                  <p className="text-white/30 text-xs mt-1">{count} раз замечено</p>
                  {skipped > 0 && <p className="text-green-400 text-xs">{skipped} раз устояла! 💪</p>}
                </div>
              )
            })}
          </div>
          <div className="glass rounded-2xl p-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Советы по триггерам</p>
            <div className="space-y-2.5">
              {[
                { emoji: '😰', tip: 'При стрессе — сделай 10 глубоких вдохов перед покупкой' },
                { emoji: '😔', tip: 'При грусти — позвони другу вместо шоппинга' },
                { emoji: '😴', tip: 'При скуке — найди бесплатное хобби на этот вечер' },
                { emoji: '🎉', tip: 'На праздник — установи лимит заранее' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-xl shrink-0">{item.emoji}</span>
                  <p className="text-white/55 text-sm">{item.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
