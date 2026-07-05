import { useState } from 'react'
import { useStore, update } from '../store/useStore'
import { format, addYears, isPast, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import PageHeader from '../components/PageHeader'
import { Mail, Lock, Unlock, Plus, Trash2 } from 'lucide-react'

export default function TimeCapsule() {
  const data = useStore()
  const capsules = data.timeCapsules || []
  const [text, setText] = useState('')
  const [years, setYears] = useState(1)
  const [adding, setAdding] = useState(false)

  const add = () => {
    if (!text.trim()) return
    const openDate = format(addYears(new Date(), years), 'yyyy-MM-dd')
    update({
      timeCapsules: [...capsules, {
        id: Date.now(),
        text: text.trim(),
        openDate,
        createdAt: new Date().toISOString(),
        opened: false,
      }],
    })
    setText('')
    setAdding(false)
  }

  const openCapsule = (id) => {
    update({
      timeCapsules: capsules.map(c => c.id === id ? { ...c, opened: true, openedAt: new Date().toISOString() } : c),
    })
  }

  const remove = (id) => update({ timeCapsules: capsules.filter(c => c.id !== id) })

  const ready = capsules.filter(c => !c.opened && isPast(parseISO(c.openDate + 'T23:59:59')))
  const waiting = capsules.filter(c => !c.opened && !isPast(parseISO(c.openDate + 'T23:59:59')))
  const opened = capsules.filter(c => c.opened)

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader kicker="письмо себе в будущее" title="Капсула времени" emoji="🌸" subtitle="откроется в нужный день"
        action={(
          <button onClick={() => setAdding(true)} className="flex items-center gap-2 bg-pink-500 text-white px-4 py-2 rounded-xl text-sm font-medium">
            <Plus size={16} /> Написать
          </button>
        )}
      />

      {adding && (
        <div className="glass-md rounded-2xl p-5 space-y-4">
          <p className="text-white/60 text-sm">Напиши письмо себе. Через год приложение его откроет.</p>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={5} autoFocus
            placeholder="Дорогая я из будущего..."
            className="w-full bg-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 border border-white/20 text-sm resize-none" />
          <div>
            <p className="text-white/40 text-xs mb-2">Открыть через</p>
            <div className="flex gap-2">
              {[1, 2, 5].map(y => (
                <button key={y} onClick={() => setYears(y)}
                  className={`px-4 py-2 rounded-xl text-sm ${years === y ? 'bg-pink-500 text-white' : 'bg-white/10 text-white/50'}`}>
                  {y} {y === 1 ? 'год' : 'года'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={add} className="flex-1 bg-pink-500 text-white py-2.5 rounded-xl text-sm font-medium">Запечатать</button>
            <button onClick={() => setAdding(false)} className="flex-1 glass text-white/60 py-2.5 rounded-xl text-sm">Отмена</button>
          </div>
        </div>
      )}

      {ready.length > 0 && (
        <div className="space-y-3">
          <p className="text-pink-400 text-xs uppercase tracking-wider flex items-center gap-2"><Unlock size={14} /> Готово к открытию!</p>
          {ready.map(c => (
            <div key={c.id} className="glass-md rounded-2xl p-5 border border-pink-400/30">
              <p className="text-white/80 whitespace-pre-wrap">{c.text}</p>
              <button onClick={() => openCapsule(c.id)} className="mt-3 text-sm text-pink-400 font-medium">Открыть капсулу →</button>
            </div>
          ))}
        </div>
      )}

      {waiting.length > 0 && (
        <div className="space-y-3">
          <p className="text-white/40 text-xs uppercase tracking-wider flex items-center gap-2"><Lock size={14} /> Ждут ({waiting.length})</p>
          {waiting.map(c => (
            <div key={c.id} className="glass rounded-2xl p-4 flex items-center gap-3 opacity-70">
              <Mail size={20} className="text-white/30 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-white/50 text-sm truncate">{c.text.slice(0, 60)}…</p>
                <p className="text-white/30 text-xs mt-1">Откроется {format(parseISO(c.openDate), 'd MMMM yyyy', { locale: ru })}</p>
              </div>
              <button onClick={() => remove(c.id)} className="text-white/20 hover:text-red-400"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}

      {opened.length > 0 && (
        <div className="space-y-3">
          <p className="text-white/40 text-xs uppercase tracking-wider">Открытые</p>
          {opened.map(c => (
            <div key={c.id} className="glass rounded-2xl p-4 opacity-60">
              <p className="text-white/60 text-sm whitespace-pre-wrap">{c.text}</p>
              <p className="text-white/25 text-xs mt-2">Открыто {c.openedAt ? format(new Date(c.openedAt), 'd MMM yyyy', { locale: ru }) : ''}</p>
            </div>
          ))}
        </div>
      )}

      {capsules.length === 0 && !adding && (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-5xl mb-3">💌</p>
          <p className="text-white/60">Напиши письмо себе через год</p>
        </div>
      )}
    </div>
  )
}
