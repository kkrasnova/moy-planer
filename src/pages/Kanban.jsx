import { useState, useRef } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { Plus, Trash2, Edit3, Check, X, GripVertical, Tag, Calendar, Flag } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const DEFAULT_COLUMNS = [
  { id: 'backlog', title: '📋 Бэклог', color: '#6b7280', limit: null },
  { id: 'todo', title: '🎯 К выполнению', color: '#8b5cf6', limit: null },
  { id: 'inprogress', title: '⚡ В процессе', color: '#f97316', limit: 3 },
  { id: 'review', title: '👀 Проверка', color: '#06b6d4', limit: null },
  { id: 'done', title: '✅ Готово', color: '#22c55e', limit: null },
]

const PRIORITIES = [
  { key: 'low', label: 'Низкий', color: 'text-slate-400', bg: 'bg-slate-500/20', dot: 'bg-slate-400' },
  { key: 'medium', label: 'Средний', color: 'text-yellow-400', bg: 'bg-yellow-500/20', dot: 'bg-yellow-400' },
  { key: 'high', label: 'Высокий', color: 'text-orange-400', bg: 'bg-orange-500/20', dot: 'bg-orange-400' },
  { key: 'critical', label: 'Критичный', color: 'text-red-400', bg: 'bg-red-500/20', dot: 'bg-red-400' },
]

const LABELS = ['💻 Работа', '🏠 Личное', '📚 Учёба', '💪 Здоровье', '🎨 Творчество', '🛒 Покупки']

function KanbanCard({ card, onDelete, onEdit, onMove, columns }) {
  const [showMenu, setShowMenu] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(card.title)
  const [editPriority, setEditPriority] = useState(card.priority || 'medium')
  const [editLabel, setEditLabel] = useState(card.label || '')
  const [editDue, setEditDue] = useState(card.due || '')
  const prio = PRIORITIES.find(p => p.key === card.priority) || PRIORITIES[0]

  const startEditing = () => {
    setEditText(card.title)
    setEditPriority(card.priority || 'medium')
    setEditLabel(card.label || '')
    setEditDue(card.due || '')
    setEditing(true)
  }

  const saveEdit = () => {
    if (editText.trim()) onEdit({ ...card, title: editText.trim(), priority: editPriority, label: editLabel, due: editDue })
    setEditing(false)
  }

  return (
    <div className="glass rounded-xl p-3 mb-2 group cursor-default select-none animate-fade-up relative"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}>

      {/* Priority dot */}
      <div className={`absolute top-3 right-3 w-2 h-2 rounded-full ${prio.dot} opacity-70`} />

      {/* Title */}
      {editing ? (
        <div className="mb-2">
          <textarea value={editText} onChange={e => setEditText(e.target.value)}
            rows={2} autoFocus
            className="w-full bg-white/8 rounded-lg px-2 py-1.5 text-white text-sm resize-none border border-purple-500/40 outline-none mb-2" />
          <div className="flex gap-1 mb-2">
            {PRIORITIES.map(p => (
              <button key={p.key} onClick={() => setEditPriority(p.key)}
                className={`flex-1 py-1 rounded-lg text-xs transition-all ${editPriority === p.key ? p.bg + ' ' + p.color : 'glass text-white/30 hover:text-white/60'}`}
                style={{ fontSize: '10px' }}>
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mb-2">
            <select value={editLabel} onChange={e => setEditLabel(e.target.value)}
              className="flex-1 bg-white/6 text-white/50 text-xs rounded-lg px-2 py-1.5 border-0 outline-none">
              <option value="">Метка...</option>
              {LABELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <input type="date" value={editDue} onChange={e => setEditDue(e.target.value)}
              className="flex-1 bg-white/6 text-white/50 text-xs rounded-lg px-2 py-1.5 border-0 outline-none" />
          </div>
          <div className="flex gap-1.5">
            <button onClick={saveEdit} className="flex-1 py-1 bg-purple-500/30 text-purple-300 rounded-lg text-xs hover:bg-purple-500/50 transition-colors">
              <Check size={12} className="inline" />
            </button>
            <button onClick={() => setEditing(false)} className="flex-1 py-1 glass text-white/40 rounded-lg text-xs hover:text-white/70 transition-colors">
              <X size={12} className="inline" />
            </button>
          </div>
        </div>
      ) : (
        <p className="text-white/80 text-sm leading-snug mb-2 pr-4">{card.title}</p>
      )}

      {/* Meta */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {card.label && (
          <span className="text-xs text-white/40 bg-white/6 px-1.5 py-0.5 rounded-md">{card.label}</span>
        )}
        {card.due && (
          <span className="text-xs text-white/35 flex items-center gap-0.5">
            <Calendar size={9} />{format(new Date(card.due + 'T00:00'), 'd MMM', { locale: ru })}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={startEditing}
          className="p-1 text-white/30 hover:text-white/70 hover:bg-white/8 rounded-lg transition-all">
          <Edit3 size={12} />
        </button>

        {/* Move to column */}
        <div className="flex gap-1 flex-1">
          {columns.filter(c => c.id !== card.columnId).map(col => (
            <button key={col.id} onClick={() => onMove(card.id, col.id)}
              className="px-1.5 py-0.5 rounded text-xs transition-colors hover:bg-white/10 text-white/25 hover:text-white/60"
              title={`Переместить в ${col.title}`}
              style={{ fontSize: '9px' }}>
              →{col.title.split(' ')[0]}
            </button>
          ))}
        </div>

        <button onClick={() => onDelete(card.id)}
          className="p-1 text-white/20 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  )
}

function AddCardForm({ columnId, onAdd, onClose }) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [label, setLabel] = useState('')
  const [due, setDue] = useState('')

  const submit = () => {
    if (!title.trim()) return
    onAdd({ title: title.trim(), priority, label, due, columnId })
    onClose()
  }

  return (
    <div className="glass rounded-xl p-3 animate-scale-in" style={{ border: '1px solid rgba(139,92,246,0.3)' }}>
      <textarea value={title} onChange={e => setTitle(e.target.value)}
        placeholder="Название задачи..."
        rows={2} autoFocus
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }}
        className="w-full bg-white/6 rounded-lg px-2 py-1.5 text-white text-sm resize-none border-0 outline-none placeholder-white/25 mb-2" />

      <div className="flex gap-1 mb-2">
        {PRIORITIES.map(p => (
          <button key={p.key} onClick={() => setPriority(p.key)}
            className={`flex-1 py-1 rounded-lg text-xs transition-all ${priority === p.key ? p.bg + ' ' + p.color : 'glass text-white/30 hover:text-white/60'}`}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2 mb-2">
        <select value={label} onChange={e => setLabel(e.target.value)}
          className="flex-1 bg-white/6 text-white/50 text-xs rounded-lg px-2 py-1.5 border-0 outline-none">
          <option value="">Метка...</option>
          {LABELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <input type="date" value={due} onChange={e => setDue(e.target.value)}
          className="flex-1 bg-white/6 text-white/50 text-xs rounded-lg px-2 py-1.5 border-0 outline-none" />
      </div>

      <div className="flex gap-1.5">
        <button onClick={submit} disabled={!title.trim()}
          className="flex-1 py-1.5 bg-purple-500/40 text-purple-200 rounded-lg text-xs font-medium hover:bg-purple-500/60 transition-colors disabled:opacity-40">
          Добавить
        </button>
        <button onClick={onClose} className="flex-1 py-1.5 glass text-white/40 rounded-lg text-xs hover:text-white/70 transition-colors">
          Отмена
        </button>
      </div>
    </div>
  )
}

export default function Kanban() {
  const data = useStore()
  const [addingTo, setAddingTo] = useState(null)
  const [editingCol, setEditingCol] = useState(null)
  const [dragCard, setDragCard] = useState(null)
  const [dragOver, setDragOver] = useState(null)

  const columns = data.kanbanColumns || DEFAULT_COLUMNS
  const cards = data.kanbanCards || []

  const addCard = (cardData) => {
    const card = { id: Date.now(), ...cardData, createdAt: new Date().toISOString() }
    update({ kanbanCards: [...cards, card] })
  }

  const editCard = (updated) => {
    update({ kanbanCards: cards.map(c => c.id === updated.id ? updated : c) })
  }

  const deleteCard = (id) => {
    update({ kanbanCards: cards.filter(c => c.id !== id) })
  }

  const moveCard = (cardId, toColumnId) => {
    update({ kanbanCards: cards.map(c => c.id === cardId ? { ...c, columnId: toColumnId } : c) })
  }

  // Drag handlers
  const handleDragStart = (cardId) => setDragCard(cardId)
  const handleDragOver = (e, colId) => { e.preventDefault(); setDragOver(colId) }
  const handleDrop = (e, colId) => {
    e.preventDefault()
    if (dragCard) moveCard(dragCard, colId)
    setDragCard(null); setDragOver(null)
  }

  const totalCards = cards.length
  const doneCards = cards.filter(c => c.columnId === 'done').length
  const inProgressCards = cards.filter(c => c.columnId === 'inprogress').length
  const criticalCards = cards.filter(c => c.priority === 'critical' && c.columnId !== 'done').length

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        kicker={`${doneCards}/${totalCards} задач · ${inProgressCards} в работе`}
        title="Канбан" emoji="📋" subtitle="двигай задачи по колонкам" />

      {/* Progress bar */}
      {totalCards > 0 && (
        <div className="glass rounded-2xl p-4 mb-5">
          <div className="flex justify-between text-xs text-white/40 mb-2">
            <span>Общий прогресс</span>
            <span>{doneCards}/{totalCards} ({Math.round(doneCards / totalCards * 100)}%)</span>
          </div>
          <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
            <div className="progress-bar h-full transition-all duration-700" style={{ width: `${totalCards ? (doneCards / totalCards) * 100 : 0}%` }} />
          </div>
        </div>
      )}

      {/* Columns */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map(col => {
          const colCards = cards.filter(c => c.columnId === col.id)
          const isOver = dragOver === col.id
          const overLimit = col.limit && colCards.length > col.limit
          return (
            <div key={col.id} className="shrink-0 w-64 flex flex-col"
              onDragOver={e => handleDragOver(e, col.id)}
              onDrop={e => handleDrop(e, col.id)}>
              {/* Column header */}
              <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl mb-2 transition-all ${isOver ? 'scale-[1.02]' : ''}`}
                style={{ background: col.color + '18', border: `1px solid ${col.color}30` }}>
                <div className="flex items-center gap-2">
                  <span className="text-white/80 text-sm font-semibold">{col.title}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                    style={{ background: col.color + '25', color: col.color }}>
                    {colCards.length}{col.limit ? `/${col.limit}` : ''}
                  </span>
                  {overLimit && <span className="text-orange-400 text-xs">⚠️</span>}
                </div>
                <button onClick={() => setAddingTo(col.id)}
                  className="text-white/30 hover:text-white/70 hover:bg-white/8 p-1 rounded-lg transition-all">
                  <Plus size={14} />
                </button>
              </div>

              {/* Drop zone */}
              <div className={`flex-1 min-h-24 rounded-xl p-2 transition-all ${
                isOver ? 'bg-white/6 ring-1' : 'bg-white/2'
              }`}
                style={{ borderColor: isOver ? col.color + '60' : 'transparent', border: isOver ? `1px solid ${col.color}40` : '1px solid transparent' }}>

                {/* Add form */}
                {addingTo === col.id && (
                  <div className="mb-2">
                    <AddCardForm columnId={col.id} onAdd={addCard} onClose={() => setAddingTo(null)} />
                  </div>
                )}

                {/* Cards */}
                {colCards.length === 0 && addingTo !== col.id && (
                  <div className="text-center py-6 text-white/15 text-xs">
                    Перетащи сюда или нажми +
                  </div>
                )}
                {colCards.map(card => (
                  <div key={card.id} draggable onDragStart={() => handleDragStart(card.id)}
                    className="cursor-grab active:cursor-grabbing">
                    <KanbanCard card={card} columns={columns} onDelete={deleteCard} onEdit={editCard} onMove={moveCard} />
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="glass rounded-2xl p-4 mt-4">
        <p className="text-white/30 text-xs uppercase tracking-wider mb-2">Приоритеты</p>
        <div className="flex gap-4 flex-wrap">
          {PRIORITIES.map(p => (
            <div key={p.key} className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${p.dot}`} />
              <span className={`text-xs ${p.color}`}>{p.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
