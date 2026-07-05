import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet, PiggyBank, Pencil, Check, X } from 'lucide-react'

const CATEGORIES = {
  income: ['💼 Работа', '💰 Фриланс', '🎁 Подарок', '📈 Инвестиции', '🎰 Прочее'],
  expense: ['🍔 Еда', '🚗 Транспорт', '🛍️ Покупки', '🏠 Жильё', '💊 Здоровье', '🎬 Развлечения', '📚 Обучение', '💆 Красота', '⚡ Коммуналка', '📱 Связь', '💳 Прочее']
}

export default function Finance() {
  const data = useStore()
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES.expense[0])
  const [desc, setDesc] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [filterMonth, setFilterMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({ type: 'expense', amount: '', category: '', desc: '', date: '' })

  const finances = data.finances || []

  const startEdit = (entry) => {
    setEditId(entry.id)
    setEditForm({ type: entry.type, amount: String(entry.amount), category: entry.category, desc: entry.desc || '', date: entry.date })
  }
  const cancelEdit = () => setEditId(null)
  const saveEdit = () => {
    if (!editForm.amount || isNaN(Number(editForm.amount))) return
    update({ finances: finances.map(f => f.id === editId ? { ...f, type: editForm.type, amount: Number(editForm.amount), category: editForm.category, desc: editForm.desc.trim(), date: editForm.date } : f) })
    setEditId(null)
  }

  const add = () => {
    if (!amount || isNaN(Number(amount))) return
    const entry = { id: Date.now(), type, amount: Number(amount), category, desc: desc.trim(), date }
    update({ finances: [...finances, entry] })
    setAmount('')
    setDesc('')
  }

  const remove = (id) => update({ finances: finances.filter(f => f.id !== id) })

  const monthStart = new Date(filterMonth + '-01')
  const monthEnd = endOfMonth(monthStart)
  const monthFinances = finances.filter(f => {
    const d = new Date(f.date + 'T00:00')
    return d >= monthStart && d <= monthEnd
  }).sort((a, b) => b.date.localeCompare(a.date))

  const totalIncome = monthFinances.filter(f => f.type === 'income').reduce((s, f) => s + f.amount, 0)
  const totalExpense = monthFinances.filter(f => f.type === 'expense').reduce((s, f) => s + f.amount, 0)
  const balance = totalIncome - totalExpense

  // Category breakdown
  const expenseByCat = {}
  monthFinances.filter(f => f.type === 'expense').forEach(f => {
    expenseByCat[f.category] = (expenseByCat[f.category] || 0) + f.amount
  })
  const catList = Object.entries(expenseByCat).sort((a, b) => b[1] - a[1])
  const maxCat = catList[0]?.[1] || 1

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Финансы" emoji="💰" subtitle="бюджет под контролем" />

      {/* Month selector */}
      <div className="flex items-center gap-3 mb-5">
        <input type="month" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
          className="glass rounded-xl px-4 py-2 text-white text-sm border-0" />
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="glass rounded-2xl p-4 text-center" style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.08))' }}>
          <TrendingUp size={18} className="text-green-400 mx-auto mb-2" />
          <p className="text-green-400 font-bold text-xl">+{totalIncome.toLocaleString()}</p>
          <p className="text-white/40 text-xs">Доходы</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.12), rgba(236,72,153,0.08))' }}>
          <TrendingDown size={18} className="text-red-400 mx-auto mb-2" />
          <p className="text-red-400 font-bold text-xl">-{totalExpense.toLocaleString()}</p>
          <p className="text-white/40 text-xs">Расходы</p>
        </div>
        <div className={`glass rounded-2xl p-4 text-center`} style={{ background: balance >= 0 ? 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(99,102,241,0.08))' : 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(239,68,68,0.08))' }}>
          <PiggyBank size={18} className={`${balance >= 0 ? 'text-purple-400' : 'text-orange-400'} mx-auto mb-2`} />
          <p className={`font-bold text-xl ${balance >= 0 ? 'text-purple-300' : 'text-orange-300'}`}>
            {balance >= 0 ? '+' : ''}{balance.toLocaleString()}
          </p>
          <p className="text-white/40 text-xs">Баланс</p>
        </div>
      </div>

      {/* Category chart */}
      {catList.length > 0 && (
        <div className="glass rounded-2xl p-4 mb-5">
          <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Расходы по категориям</p>
          <div className="space-y-2.5">
            {catList.slice(0, 6).map(([cat, amount]) => (
              <div key={cat}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/60">{cat}</span>
                  <span className="text-white/50">{amount.toLocaleString()} ₽</span>
                </div>
                <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                  <div className="h-full progress-bar" style={{ width: `${(amount / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add form */}
      <div className="glass rounded-2xl p-5 mb-5 neon-border">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-4">Добавить транзакцию</p>

        <div className="flex gap-2 mb-4">
          {['expense', 'income'].map(t => (
            <button key={t} onClick={() => { setType(t); setCategory(CATEGORIES[t][0]) }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                type === t
                  ? t === 'income' ? 'bg-green-500/30 text-green-300 ring-1 ring-green-400/40' : 'bg-red-500/30 text-red-300 ring-1 ring-red-400/40'
                  : 'glass text-white/40 hover:text-white/70'
              }`}>
              {t === 'income' ? '💰 Доход' : '💸 Расход'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-white/40 text-xs mb-1 block">Сумма (₽)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              placeholder="0"
              className="w-full bg-white/8 border border-white/10 focus:border-green-500/50 rounded-xl px-3 py-2.5 text-white text-sm transition-colors" />
          </div>
          <div>
            <label className="text-white/40 text-xs mb-1 block">Дата</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full bg-white/8 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm" />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-3">
          {CATEGORIES[type].map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-2.5 py-1 rounded-full text-xs transition-all ${category === c ? 'bg-purple-500 text-white' : 'glass text-white/40 hover:text-white/70'}`}>
              {c}
            </button>
          ))}
        </div>

        <input value={desc} onChange={e => setDesc(e.target.value)}
          placeholder="Описание (необязательно)..."
          className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-4" />

        <button onClick={add} disabled={!amount || isNaN(Number(amount))}
          className="w-full py-2.5 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:shadow-lg transition-all hover:scale-[1.02]">
          Добавить
        </button>
      </div>

      {/* Transactions */}
      <div className="space-y-2">
        {monthFinances.map((entry, idx) => (
          <div key={entry.id} className="glass rounded-xl px-4 py-3 animate-fade-up group"
            style={{ animationDelay: `${idx * 0.03}s` }}>
            {editId === entry.id ? (
              <div className="space-y-3">
                <div className="flex gap-2">
                  {['expense', 'income'].map(t => (
                    <button key={t} onClick={() => setEditForm(f => ({ ...f, type: t, category: CATEGORIES[t].includes(f.category) ? f.category : CATEGORIES[t][0] }))}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${editForm.type === t ? (t === 'income' ? 'bg-green-500/30 text-green-300 ring-1 ring-green-400/40' : 'bg-red-500/30 text-red-300 ring-1 ring-red-400/40') : 'glass text-white/40 hover:text-white/70'}`}>
                      {t === 'income' ? '💰 Доход' : '💸 Расход'}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={editForm.amount} onChange={e => setEditForm(f => ({ ...f, amount: e.target.value }))}
                    className="bg-white/8 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" placeholder="Сумма" />
                  <input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))}
                    className="bg-white/8 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {CATEGORIES[editForm.type].map(c => (
                    <button key={c} onClick={() => setEditForm(f => ({ ...f, category: c }))}
                      className={`px-2.5 py-1 rounded-full text-xs transition-all ${editForm.category === c ? 'bg-purple-500 text-white' : 'glass text-white/40 hover:text-white/70'}`}>
                      {c}
                    </button>
                  ))}
                </div>
                <input value={editForm.desc} onChange={e => setEditForm(f => ({ ...f, desc: e.target.value }))}
                  placeholder="Описание..."
                  className="w-full bg-white/6 border border-white/10 rounded-lg px-3 py-2 text-sm text-white" />
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={14} /> Сохранить</button>
                  <button onClick={cancelEdit} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={14} /> Отмена</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm ${
                  entry.type === 'income' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  {entry.type === 'income' ? '+' : '-'}
                </div>
                <div className="flex-1">
                  <p className="text-white/75 text-sm">{entry.category}{entry.desc ? ` — ${entry.desc}` : ''}</p>
                  <p className="text-white/30 text-xs">{format(new Date(entry.date + 'T00:00'), 'd MMM', { locale: ru })}</p>
                </div>
                <span className={`font-bold text-sm ${entry.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                  {entry.type === 'income' ? '+' : '-'}{entry.amount.toLocaleString()} ₽
                </span>
                <button onClick={() => startEdit(entry)} className="text-white/15 hover:text-purple-400 transition-colors opacity-0 group-hover:opacity-100">
                  <Pencil size={14} />
                </button>
                <button onClick={() => remove(entry.id)} className="text-white/15 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
        {monthFinances.length === 0 && (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="text-3xl mb-2">💸</p>
            <p className="text-white/40 text-sm">Нет транзакций за этот месяц</p>
          </div>
        )}
      </div>
    </div>
  )
}
