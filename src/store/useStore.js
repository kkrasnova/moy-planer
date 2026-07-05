import { useState, useEffect } from 'react'

const STORAGE_KEY = 'myplanner_v3'
const STORAGE_BACKUP_KEY = 'myplanner_v3_backup'

const defaultData = {
  tasks: [],
  weeklyTasks: {},
  monthlyNotes: {},
  ideas: [],
  thoughts: [],
  dreams: [],
  habits: [],
  habitLogs: {},
  danceGoals: [],
  danceRoutines: [],
  danceSessions: [],
  codeGoals: [],
  focusSessions: [],
  moods: [],
  gratitude: [],
  bucketList: [],
  routines: { morning: [], evening: [] },
  routineLogs: {},
  waterLog: {},
  waterGoal: 8,
  pomodoroSettings: { work: 25, break: 5 },
  theme: 'purple',
  pinnedNote: '',
  kanbanTasks: [],
  goals: [],
  readingList: [],
  finances: [],
  journal: [],
  affirmations: [],
  sleepLog: [],
  musicMoods: [],
  wishlist: [],
  profile: { name: 'Привет!', avatar: '🌸', bio: '' },
  notifications: [],
  achievements: [],
  streakRecord: 0,
  totalFocusMinutes: 0,
  xp: 0,
  level: 1,
  notes: [],
  recipes: [],
  workouts: [],
  bodyMetrics: [],
  socialGoals: [],
  learningGoals: [],
  dailyPlans: {},
  timeCapsules: [],
  challenges: [],
  dreamMapItems: [],
  weeklyReports: [],
  aiPlans: [],
  strategies: [],
  aiChatMessages: [],
  aiDailyBriefs: {},
  adhdMode: false,
  friends: [
    { id: 1, name: 'Аня', avatar: '🌸', xp: 420, level: 3 },
    { id: 2, name: 'Макс', avatar: '🚀', xp: 680, level: 4 },
    { id: 3, name: 'Катя', avatar: '✨', xp: 290, level: 2 },
  ],
  settings: { showMorningCheckIn: true },
}

function loadData() {
  try {
    const hydrate = (saved) => ({
      ...defaultData,
      ...saved,
      routines: { ...defaultData.routines, ...(saved.routines || {}) },
      profile: { ...defaultData.profile, ...(saved.profile || {}) },
    })

    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return hydrate(JSON.parse(raw))

    const backup = localStorage.getItem(STORAGE_BACKUP_KEY)
    if (backup) return hydrate(JSON.parse(backup))

    // migrate from old keys
    for (const key of ['myplanner_v2', 'myplanner_data']) {
      const old = localStorage.getItem(key)
      if (old) {
        const parsed = JSON.parse(old)
        return hydrate(parsed)
      }
    }
  } catch {}
  return { ...defaultData }
}

function saveData(data) {
  try {
    const payload = JSON.stringify(data)
    localStorage.setItem(STORAGE_KEY, payload)
    localStorage.setItem(STORAGE_BACKUP_KEY, payload)
  } catch {}
}

let _data = loadData()

let _listeners = []

function notify() { _listeners.forEach(fn => fn({ ..._data })) }

export function getStoreData() {
  return { ..._data }
}

export function update(partial) {
  const nextPartial = typeof partial === 'function' ? partial(_data) : partial
  _data = { ..._data, ...nextPartial }
  saveData(_data)
  notify()
}

function setupPersistenceGuards() {
  if (typeof window === 'undefined') return
  const flush = () => saveData(_data)
  window.addEventListener('beforeunload', flush)
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
}

setupPersistenceGuards()

export function useStore() {
  const [state, setState] = useState(_data)
  useEffect(() => {
    _listeners.push(setState)
    return () => { _listeners = _listeners.filter(l => l !== setState) }
  }, [])
  return state
}
