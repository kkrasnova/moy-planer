import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { BookOpen, Plus, Trash2, Star, Check, Search, BookMarked, TrendingUp, Lightbulb } from 'lucide-react'

const GENRES = ['📖 Художественная', '🧠 Non-fiction', '🔬 Наука', '💼 Бизнес', '🌱 Саморазвитие', '💻 Технологии', '🎭 Биография', '🌍 История', '🔮 Фантастика', '💜 Психология']
const STATUS = {
  wishlist: { label: 'Хочу прочитать', color: 'text-blue-400', bg: 'bg-blue-500/20', dot: 'bg-blue-400', emoji: '📋' },
  reading: { label: 'Читаю сейчас', color: 'text-yellow-400', bg: 'bg-yellow-500/20', dot: 'bg-yellow-400', emoji: '📖' },
  done: { label: 'Прочитала', color: 'text-green-400', bg: 'bg-green-500/20', dot: 'bg-green-400', emoji: '✅' },
  paused: { label: 'Отложила', color: 'text-slate-400', bg: 'bg-slate-500/20', dot: 'bg-slate-400', emoji: '⏸️' },
}

function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} onClick={() => onChange(n)}
          className="text-lg transition-all hover:scale-125">
          <Star size={16} className={n <= value ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'} fill={n <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  )
}

function BookCard({ book, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [note, setNote] = useState('')
  const s = STATUS[book.status]

  const addNote = () => {
    if (!note.trim()) return
    onUpdate({ ...book, notes: [...(book.notes || []), { text: note.trim(), date: new Date().toISOString() }] })
    setNote('')
  }

  const updateProgress = (pages) => {
    onUpdate({ ...book, pagesRead: Math.min(pages, book.totalPages || 9999) })
  }

  const pct = book.totalPages && book.pagesRead ? Math.round(book.pagesRead / book.totalPages * 100) : null

  return (
    <div className={`glass rounded-2xl overflow-hidden animate-fade-up group ${book.status === 'reading' ? 'ring-1 ring-yellow-400/30' : ''}`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Book cover placeholder */}
          <div className="w-12 h-16 rounded-lg shrink-0 flex items-center justify-center text-2xl"
            style={{ background: `linear-gradient(135deg, ${['#8b5cf6', '#ec4899', '#3b82f6', '#22c55e', '#f97316'][book.id % 5]}40, ${['#6d28d9', '#db2777', '#2563eb', '#16a34a', '#ea580c'][book.id % 5]}25)`, border: '1px solid rgba(255,255,255,0.1)' }}>
            📚
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm leading-snug">{book.title}</p>
            {book.author && <p className="text-white/40 text-xs mt-0.5">{book.author}</p>}
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className={`text-xs px-2 py-0.5 rounded-full ${s.bg} ${s.color}`}>
                {s.emoji} {s.label}
              </span>
              {book.genre && <span className="text-white/25 text-xs">{book.genre}</span>}
            </div>
            {book.rating > 0 && (
              <div className="flex items-center gap-1 mt-1.5">
                {[1, 2, 3, 4, 5].map(n => (
                  <Star key={n} size={12} className={n <= book.rating ? 'text-yellow-400' : 'text-white/15'} fill={n <= book.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button onClick={() => setExpanded(v => !v)} className="p-1 text-white/25 hover:text-white/60 transition-colors">
              <BookMarked size={13} />
            </button>
            <button onClick={() => onDelete(book.id)} className="p-1 text-white/20 hover:text-red-400 transition-colors">
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {pct !== null && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-white/30 mb-1">
              <span>{book.pagesRead} / {book.totalPages} стр</span>
              <span>{pct}%</span>
            </div>
            <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${pct}%`, background: book.status === 'done' ? 'linear-gradient(90deg, #22c55e, #10b981)' : 'linear-gradient(90deg, #f59e0b, #f97316)' }} />
            </div>
          </div>
        )}
      </div>

      {/* Expanded section */}
      {expanded && (
        <div className="border-t border-white/8 p-4 animate-scale-in">
          {/* Edit title / author / genre */}
          <div className="mb-3 space-y-2">
            <input value={book.title} onChange={e => onUpdate({ ...book, title: e.target.value })}
              placeholder="Название книги"
              className="w-full bg-white/6 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs" />
            <input value={book.author || ''} onChange={e => onUpdate({ ...book, author: e.target.value })}
              placeholder="Автор"
              className="w-full bg-white/6 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs" />
            <div className="flex gap-1.5 flex-wrap">
              {GENRES.map(g => (
                <button key={g} onClick={() => onUpdate({ ...book, genre: g })}
                  className={`px-2 py-0.5 rounded-full text-xs transition-all ${book.genre === g ? 'bg-emerald-500/25 text-emerald-300 ring-1 ring-emerald-400/30' : 'glass text-white/35 hover:text-white/65'}`}>
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Status change */}
          <div className="flex gap-1.5 flex-wrap mb-3">
            {Object.entries(STATUS).map(([k, v]) => (
              <button key={k} onClick={() => onUpdate({ ...book, status: k })}
                className={`px-2.5 py-1 rounded-lg text-xs transition-all ${book.status === k ? `${v.bg} ${v.color} ring-1` : 'glass text-white/35 hover:text-white/65'}`}>
                {v.emoji} {v.label}
              </button>
            ))}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-white/35 text-xs">Оценка:</span>
            <StarRating value={book.rating || 0} onChange={r => onUpdate({ ...book, rating: r })} />
          </div>

          {/* Pages */}
          <div className="flex gap-2 mb-3">
            <input type="number" placeholder="Страниц прочитано" value={book.pagesRead || ''}
              onChange={e => onUpdate({ ...book, pagesRead: Number(e.target.value) })}
              className="flex-1 bg-white/6 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs" />
            <input type="number" placeholder="Всего страниц" value={book.totalPages || ''}
              onChange={e => onUpdate({ ...book, totalPages: Number(e.target.value) })}
              className="flex-1 bg-white/6 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs" />
          </div>

          {/* Notes */}
          {(book.notes || []).length > 0 && (
            <div className="mb-3 space-y-1.5">
              {book.notes.map((n, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Lightbulb size={12} className="text-yellow-400/60 shrink-0 mt-0.5" />
                  <p className="text-white/50 text-xs">{n.text}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <input value={note} onChange={e => setNote(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addNote()}
              placeholder="💡 Цитата или мысль из книги..."
              className="flex-1 bg-white/6 border border-white/10 rounded-lg px-2 py-1.5 text-white text-xs placeholder-white/25" />
            <button onClick={addNote} disabled={!note.trim()}
              className="px-3 py-1.5 bg-yellow-500/25 text-yellow-300 rounded-lg text-xs hover:bg-yellow-500/40 transition-colors disabled:opacity-40">
              Добавить
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Reading() {
  const data = useStore()
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [genre, setGenre] = useState(GENRES[4])
  const [status, setStatus] = useState('wishlist')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)

  const books = data.readingList || []

  const add = () => {
    if (!title.trim()) return
    const book = { id: Date.now(), title: title.trim(), author: author.trim(), genre, status, rating: 0, notes: [], createdAt: new Date().toISOString() }
    update({ readingList: [...books, book], xp: (data.xp || 0) + 5 })
    setTitle(''); setAuthor('')
    setShowForm(false)
  }

  const updateBook = (updated) => update({ readingList: books.map(b => b.id === updated.id ? updated : b) })
  const deleteBook = (id) => update({ readingList: books.filter(b => b.id !== id) })

  const filtered = books.filter(b => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false
    if (search && !b.title.toLowerCase().includes(search.toLowerCase()) && !b.author?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const currentlyReading = books.filter(b => b.status === 'reading')
  const doneCount = books.filter(b => b.status === 'done').length
  const wishCount = books.filter(b => b.status === 'wishlist').length
  const avgRating = books.filter(b => b.rating > 0).length
    ? (books.filter(b => b.rating > 0).reduce((s, b) => s + b.rating, 0) / books.filter(b => b.rating > 0).length).toFixed(1)
    : null

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader
        kicker={`${doneCount} прочитано · ${books.length} всего`}
        title="Книги" emoji="📚" subtitle="что ты читаешь"
        action={(
          <button onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 shadow-lg">
            <Plus size={15} /> Книга
          </button>
        )}
      />

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2.5 mb-5">
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-yellow-400 font-bold text-lg">{currentlyReading.length}</p>
          <p className="text-white/30 text-xs">Читаю</p>
        </div>
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-green-400 font-bold text-lg">{doneCount}</p>
          <p className="text-white/30 text-xs">Прочитала</p>
        </div>
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-blue-400 font-bold text-lg">{wishCount}</p>
          <p className="text-white/30 text-xs">Хочу</p>
        </div>
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-amber-400 font-bold text-lg">{avgRating || '—'}</p>
          <p className="text-white/30 text-xs">Рейтинг</p>
        </div>
      </div>

      {/* Currently reading banner */}
      {currentlyReading.length > 0 && (
        <div className="glass rounded-2xl p-4 mb-5" style={{ background: 'linear-gradient(135deg, rgba(234,179,8,0.1), rgba(249,115,22,0.07))' }}>
          <p className="text-white/40 text-xs uppercase tracking-wider mb-2">📖 Читаю сейчас</p>
          {currentlyReading.map(b => (
            <div key={b.id} className="flex items-center gap-2">
              <p className="text-white font-medium text-sm flex-1">{b.title}</p>
              {b.author && <p className="text-white/35 text-xs">{b.author}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <div className="glass rounded-2xl p-5 mb-5 animate-scale-in" style={{ border: '1px solid rgba(16,185,129,0.25)' }}>
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Добавить книгу</p>
          <input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Название книги *"
            className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-2" />
          <input value={author} onChange={e => setAuthor(e.target.value)}
            placeholder="Автор"
            className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 mb-3" />
          <div className="flex gap-2 flex-wrap mb-3">
            {GENRES.map(g => (
              <button key={g} onClick={() => setGenre(g)}
                className={`px-2.5 py-1 rounded-full text-xs transition-all ${genre === g ? 'bg-emerald-500/25 text-emerald-300 ring-1 ring-emerald-400/30' : 'glass text-white/35 hover:text-white/65'}`}>
                {g}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mb-4">
            {Object.entries(STATUS).map(([k, v]) => (
              <button key={k} onClick={() => setStatus(k)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${status === k ? `${v.bg} ${v.color} ring-1` : 'glass text-white/35 hover:text-white/65'}`}>
                {v.emoji} {v.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={add} disabled={!title.trim()}
              className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-[1.02] transition-all">
              Добавить книгу
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 glass text-white/50 rounded-xl text-sm hover:text-white/70">
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      {books.length > 0 && (
        <div className="relative mb-3">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Поиск книг..."
            className="w-full glass rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/25 border-0" />
        </div>
      )}

      {/* Status filter */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
        {[{ key: 'all', label: 'Все', count: books.length }, ...Object.entries(STATUS).map(([k, v]) => ({ key: k, label: v.label, count: books.filter(b => b.status === k).length, emoji: v.emoji }))].map(f => (
          <button key={f.key} onClick={() => setStatusFilter(f.key)}
            className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all flex items-center gap-1 ${
              statusFilter === f.key ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30' : 'glass text-white/35 hover:text-white/65'
            }`}>
            {'emoji' in f ? f.emoji + ' ' : ''}{f.label}
            {f.count > 0 && <span className="text-white/25">{f.count}</span>}
          </button>
        ))}
      </div>

      {/* Book list */}
      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-5xl mb-3 animate-float">📚</div>
          <p className="text-white/50 font-medium">{books.length === 0 ? 'Список пуст' : 'Ничего не найдено'}</p>
          <p className="text-white/25 text-sm mt-1">{books.length === 0 ? 'Добавь первую книгу' : 'Попробуй другой фильтр'}</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((book, idx) => (
            <div key={book.id} style={{ animationDelay: `${idx * 0.03}s` }}>
              <BookCard book={book} onUpdate={updateBook} onDelete={deleteBook} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
