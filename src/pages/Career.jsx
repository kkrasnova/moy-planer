import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useStore, update } from '../store/useStore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Briefcase, Plus, Trash2, TrendingUp, Star, Users, Target, ChevronDown, ChevronUp, Pencil, Check, X } from 'lucide-react'

const SKILL_CATEGORIES = ['💻 Технические', '🗣️ Коммуникация', '🧠 Аналитика', '🎨 Творческие', '👥 Лидерство', '📊 Управление']
const WIN_TYPES = [
  { key: 'project', emoji: '🚀', label: 'Проект' },
  { key: 'feedback', emoji: '⭐', label: 'Отзыв' },
  { key: 'promotion', emoji: '🎉', label: 'Рост' },
  { key: 'skill', emoji: '📚', label: 'Навык' },
  { key: 'network', emoji: '🤝', label: 'Знакомство' },
]

function SkillCard({ skill, onUpdate, onRemove }) {
  const [open, setOpen] = useState(false)
  const levelLabels = ['', 'Новичок', 'Базовый', 'Средний', 'Продвинутый', 'Эксперт']
  const colors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#8b5cf6']
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="flex-1">
          <p className="text-white font-medium text-sm">{skill.name}</p>
          <p className="text-white/30 text-xs">{skill.category}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{ background: colors[skill.level] + '25', color: colors[skill.level] }}>
            {levelLabels[skill.level]}
          </span>
          <button onClick={() => setOpen(v => !v)} className="text-white/30 hover:text-white/60">
            {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button onClick={onRemove} className="text-white/15 hover:text-red-400 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      <div className="flex gap-1.5 mb-2">
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} onClick={() => onUpdate({ ...skill, level: n })}
            className="flex-1 h-2.5 rounded-full transition-all hover:opacity-100"
            style={{
              background: n <= skill.level ? colors[skill.level] : 'rgba(255,255,255,0.1)',
              opacity: n <= skill.level ? 1 : 0.4
            }} />
        ))}
      </div>
      {open && (
        <div className="animate-scale-in pt-2 border-t border-white/8">
          <input value={skill.name} onChange={e => onUpdate({ ...skill, name: e.target.value })}
            placeholder="Название навыка"
            className="w-full bg-white/6 rounded-lg px-2 py-1.5 text-white text-xs border-0 mb-2" />
          <div className="flex gap-1.5 flex-wrap mb-2">
            {SKILL_CATEGORIES.map(c => (
              <button key={c} onClick={() => onUpdate({ ...skill, category: c })}
                className={`px-2 py-0.5 rounded-full text-xs transition-all ${skill.category === c ? 'bg-blue-500 text-white' : 'glass text-white/40 hover:text-white/70'}`}>
                {c}
              </button>
            ))}
          </div>
          <textarea value={skill.notes || ''} onChange={e => onUpdate({ ...skill, notes: e.target.value })}
            placeholder="Что умею, что хочу улучшить..."
            rows={2}
            className="w-full bg-white/6 rounded-lg px-2 py-1.5 text-white/60 text-xs resize-none border-0 placeholder-white/20" />
          <div className="flex justify-between text-xs text-white/25 mt-1">
            <span>Добавлено: {format(new Date(skill.addedAt), 'dd.MM.yyyy')}</span>
            {skill.target && <span>Цель: {levelLabels[skill.target]}</span>}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Career() {
  const data = useStore()
  const [tab, setTab] = useState('skills')
  const [skillName, setSkillName] = useState('')
  const [skillCat, setSkillCat] = useState(SKILL_CATEGORIES[0])
  const [winText, setWinText] = useState('')
  const [winType, setWinType] = useState('project')
  const [contactName, setContactName] = useState('')
  const [contactRole, setContactRole] = useState('')
  const [contactNote, setContactNote] = useState('')
  const [jobTitle, setJobTitle] = useState(data.careerGoalTitle || '')
  const [jobDeadline, setJobDeadline] = useState(data.careerGoalDeadline || '')

  const skills = data.careerSkills || []
  const wins = data.careerWins || []
  const contacts = data.networkContacts || []

  const addSkill = () => {
    if (!skillName.trim()) return
    const s = { id: Date.now(), name: skillName.trim(), category: skillCat, level: 1, addedAt: new Date().toISOString(), notes: '' }
    update({ careerSkills: [...skills, s] })
    setSkillName('')
  }

  const updateSkill = (updated) => {
    update({ careerSkills: skills.map(s => s.id === updated.id ? updated : s) })
  }

  const removeSkill = (id) => update({ careerSkills: skills.filter(s => s.id !== id) })

  const addWin = () => {
    if (!winText.trim()) return
    const w = { id: Date.now(), text: winText.trim(), type: winType, date: new Date().toISOString() }
    update({ careerWins: [...wins, w], xp: (data.xp || 0) + 15 })
    setWinText('')
  }

  const addContact = () => {
    if (!contactName.trim()) return
    const c = { id: Date.now(), name: contactName.trim(), role: contactRole.trim(), note: contactNote.trim(), date: new Date().toISOString() }
    update({ networkContacts: [...contacts, c] })
    setContactName(''); setContactRole(''); setContactNote('')
  }

  const [editWinId, setEditWinId] = useState(null)
  const [editWinText, setEditWinText] = useState('')
  const [editWinType, setEditWinType] = useState('project')
  const startEditWin = (w) => { setEditWinId(w.id); setEditWinText(w.text); setEditWinType(w.type) }
  const saveWin = () => {
    if (!editWinText.trim()) return
    update({ careerWins: wins.map(w => w.id === editWinId ? { ...w, text: editWinText.trim(), type: editWinType } : w) })
    setEditWinId(null)
  }

  const [editContactId, setEditContactId] = useState(null)
  const [editContact, setEditContact] = useState({ name: '', role: '', note: '' })
  const startEditContact = (c) => { setEditContactId(c.id); setEditContact({ name: c.name, role: c.role || '', note: c.note || '' }) }
  const saveContact = () => {
    if (!editContact.name.trim()) return
    update({ networkContacts: contacts.map(c => c.id === editContactId ? { ...c, name: editContact.name.trim(), role: editContact.role.trim(), note: editContact.note.trim() } : c) })
    setEditContactId(null)
  }

  const avgSkillLevel = skills.length ? (skills.reduce((s, k) => s + k.level, 0) / skills.length).toFixed(1) : 0
  const expertSkills = skills.filter(s => s.level === 5).length

  const TABS = [
    { id: 'skills', label: '📈 Навыки' },
    { id: 'wins', label: '🏆 Победы' },
    { id: 'network', label: '🤝 Сеть' },
    { id: 'goal', label: '🎯 Цель' },
  ]

  return (
    <div className="p-6 animate-fade-in">
      <PageHeader title="Карьера" emoji="💼" subtitle="расти профессионально" />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="glass rounded-2xl p-4 text-center">
          <TrendingUp size={16} className="text-blue-400 mx-auto mb-1" />
          <p className="text-white font-bold text-xl">{skills.length}</p>
          <p className="text-white/35 text-xs">Навыков</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Star size={16} className="text-yellow-400 mx-auto mb-1" />
          <p className="text-white font-bold text-xl">{wins.length}</p>
          <p className="text-white/35 text-xs">Побед</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <Users size={16} className="text-green-400 mx-auto mb-1" />
          <p className="text-white font-bold text-xl">{contacts.length}</p>
          <p className="text-white/35 text-xs">Контактов</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
              tab === t.id ? 'bg-blue-500/25 text-blue-300 ring-1 ring-blue-400/40' : 'glass text-white/40 hover:text-white/70'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Skills */}
      {tab === 'skills' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Добавить навык</p>
            <div className="flex gap-2 flex-wrap mb-3">
              {SKILL_CATEGORIES.map(c => (
                <button key={c} onClick={() => setSkillCat(c)}
                  className={`px-2.5 py-1 rounded-full text-xs transition-all ${skillCat === c ? 'bg-blue-500 text-white' : 'glass text-white/40 hover:text-white/70'}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={skillName} onChange={e => setSkillName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill()}
                placeholder="Название навыка..."
                className="flex-1 bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25" />
              <button onClick={addSkill} disabled={!skillName.trim()}
                className="px-4 py-2 bg-blue-500/80 hover:bg-blue-500 text-white rounded-xl text-sm disabled:opacity-40 transition-all hover:scale-105">
                <Plus size={16} />
              </button>
            </div>
          </div>

          {skills.length > 0 && (
            <div className="glass rounded-2xl p-4 mb-4 flex items-center gap-4">
              <div className="text-center">
                <p className="text-blue-400 font-bold text-2xl">{avgSkillLevel}</p>
                <p className="text-white/30 text-xs">средний</p>
              </div>
              <div className="flex-1">
                <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000"
                    style={{ width: `${(avgSkillLevel / 5) * 100}%`, background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)' }} />
                </div>
                <p className="text-white/25 text-xs mt-1">{expertSkills} навыков на уровне Эксперт</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {skills.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center">
                <p className="text-4xl mb-2">📈</p>
                <p className="text-white/40 text-sm">Добавь свои профессиональные навыки</p>
              </div>
            ) : skills.map((s, idx) => (
              <div key={s.id} className="animate-fade-up" style={{ animationDelay: `${idx * 0.04}s` }}>
                <SkillCard skill={s} onUpdate={updateSkill} onRemove={() => removeSkill(s.id)} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wins */}
      {tab === 'wins' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Зафиксировать победу</p>
            <div className="flex gap-2 flex-wrap mb-3">
              {WIN_TYPES.map(t => (
                <button key={t.key} onClick={() => setWinType(t.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs transition-all flex items-center gap-1 ${
                    winType === t.key ? 'bg-yellow-500/25 text-yellow-300 ring-1 ring-yellow-400/40' : 'glass text-white/40 hover:text-white/70'
                  }`}>
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
            <textarea value={winText} onChange={e => setWinText(e.target.value)}
              placeholder="Что случилось? Получил похвалу от менеджера, закончил проект, выучил новый инструмент..."
              rows={3}
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/25 resize-none mb-3" />
            <button onClick={addWin} disabled={!winText.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-[1.02] transition-all">
              🏆 Записать победу (+15 XP)
            </button>
          </div>
          <div className="space-y-2.5">
            {wins.slice().reverse().map((w, idx) => {
              const t = WIN_TYPES.find(x => x.key === w.type) || WIN_TYPES[0]
              return (
                <div key={w.id} className="glass rounded-2xl p-4 animate-fade-up group"
                  style={{ animationDelay: `${idx * 0.04}s` }}>
                  {editWinId === w.id ? (
                    <div className="space-y-3">
                      <div className="flex gap-2 flex-wrap">
                        {WIN_TYPES.map(x => (
                          <button key={x.key} onClick={() => setEditWinType(x.key)}
                            className={`px-2.5 py-1 rounded-lg text-xs transition-all flex items-center gap-1 ${editWinType === x.key ? 'bg-yellow-500/25 text-yellow-300 ring-1 ring-yellow-400/40' : 'glass text-white/40 hover:text-white/70'}`}>
                            {x.emoji} {x.label}
                          </button>
                        ))}
                      </div>
                      <textarea value={editWinText} onChange={e => setEditWinText(e.target.value)} rows={3} autoFocus
                        className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm resize-none" />
                      <div className="flex gap-2">
                        <button onClick={saveWin} className="flex-1 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                        <button onClick={() => setEditWinId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <span className="text-2xl shrink-0">{t.emoji}</span>
                      <div className="flex-1">
                        <p className="text-white/75 text-sm">{w.text}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-white/25 text-xs">{format(new Date(w.date), 'd MMM yyyy', { locale: ru })}</span>
                          <span className="text-yellow-400/60 text-xs">{t.label}</span>
                        </div>
                      </div>
                      <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEditWin(w)} className="text-white/15 hover:text-purple-400 transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => update({ careerWins: wins.filter(x => x.id !== w.id) })}
                          className="text-white/15 hover:text-red-400 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {wins.length === 0 && (
              <div className="glass rounded-2xl p-10 text-center">
                <p className="text-4xl mb-2">🏆</p>
                <p className="text-white/40 text-sm">Записывай карьерные достижения</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Network */}
      {tab === 'network' && (
        <div className="animate-fade-in">
          <div className="glass rounded-2xl p-4 mb-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Добавить контакт</p>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <input value={contactName} onChange={e => setContactName(e.target.value)}
                placeholder="Имя..." className="bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/25" />
              <input value={contactRole} onChange={e => setContactRole(e.target.value)}
                placeholder="Должность / компания..." className="bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/25" />
            </div>
            <input value={contactNote} onChange={e => setContactNote(e.target.value)}
              placeholder="Как познакомились, что важно помнить..."
              className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/25 mb-3" />
            <button onClick={addContact} disabled={!contactName.trim()}
              className="w-full py-2.5 bg-green-500/80 hover:bg-green-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 transition-all">
              <Plus size={14} className="inline mr-1" /> Добавить контакт
            </button>
          </div>
          <div className="space-y-2.5">
            {contacts.map((c, idx) => (
              <div key={c.id} className="glass rounded-2xl p-4 animate-fade-up group"
                style={{ animationDelay: `${idx * 0.04}s` }}>
                {editContactId === c.id ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input value={editContact.name} onChange={e => setEditContact(f => ({ ...f, name: e.target.value }))} placeholder="Имя..." autoFocus
                        className="bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/25" />
                      <input value={editContact.role} onChange={e => setEditContact(f => ({ ...f, role: e.target.value }))} placeholder="Должность / компания..."
                        className="bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/25" />
                    </div>
                    <input value={editContact.note} onChange={e => setEditContact(f => ({ ...f, note: e.target.value }))} placeholder="Заметка..."
                      className="w-full bg-white/6 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-white/25" />
                    <div className="flex gap-2">
                      <button onClick={saveContact} className="flex-1 py-2 bg-green-500/80 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1"><Check size={13} /> Сохранить</button>
                      <button onClick={() => setEditContactId(null)} className="flex-1 py-2 glass text-white/60 rounded-lg text-xs flex items-center justify-center gap-1"><X size={13} /> Отмена</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {c.name[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{c.name}</p>
                      {c.role && <p className="text-white/40 text-xs">{c.role}</p>}
                      {c.note && <p className="text-white/30 text-xs italic mt-0.5">"{c.note}"</p>}
                    </div>
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEditContact(c)} className="text-white/15 hover:text-purple-400 transition-colors">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => update({ networkContacts: contacts.filter(x => x.id !== c.id) })}
                        className="text-white/15 hover:text-red-400 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {contacts.length === 0 && (
              <div className="glass rounded-2xl p-10 text-center">
                <p className="text-4xl mb-2">🤝</p>
                <p className="text-white/40 text-sm">Добавляй полезные профессиональные контакты</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Goal */}
      {tab === 'goal' && (
        <div className="animate-fade-in space-y-4">
          <div className="glass rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(139,92,246,0.08))' }}>
            <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Моя карьерная цель</p>
            <input value={jobTitle} onChange={e => setJobTitle(e.target.value)}
              placeholder="Стать Senior разработчиком / Открыть своё дело..."
              className="w-full bg-white/8 border border-white/12 rounded-xl px-3 py-2.5 text-white text-sm placeholder-white/25 mb-3" />
            <div className="flex items-center gap-3">
              <label className="text-white/40 text-xs">Дедлайн:</label>
              <input type="date" value={jobDeadline} onChange={e => setJobDeadline(e.target.value)}
                className="flex-1 bg-white/8 border border-white/12 rounded-xl px-3 py-2 text-white text-sm" />
            </div>
            <button onClick={() => update({ careerGoalTitle: jobTitle, careerGoalDeadline: jobDeadline })}
              className="w-full mt-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl text-sm font-medium hover:scale-[1.02] transition-all">
              Сохранить цель
            </button>
          </div>

          {data.careerGoalTitle && (
            <div className="glass rounded-2xl p-4">
              <p className="text-white/40 text-xs mb-2">Текущая цель:</p>
              <p className="text-white font-bold text-lg mb-1">{data.careerGoalTitle}</p>
              {data.careerGoalDeadline && (
                <p className="text-white/40 text-sm">📅 {format(new Date(data.careerGoalDeadline + 'T00:00'), 'd MMMM yyyy', { locale: ru })}</p>
              )}
              <div className="mt-4 p-3 rounded-xl" style={{ background: 'rgba(59,130,246,0.1)' }}>
                <p className="text-white/50 text-xs">💡 У тебя {skills.length} навыков и {wins.length} зафиксированных побед.
                  {skills.filter(s => s.level >= 4).length > 0 && ` Сильные стороны: ${skills.filter(s => s.level >= 4).map(s => s.name).join(', ')}.`}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
