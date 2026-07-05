export const TREE_AREAS = [
  { key: 'health', label: 'Здоровье', emoji: '💪', color: '#22c55e' },
  { key: 'money', label: 'Деньги', emoji: '💰', color: '#10b981' },
  { key: 'love', label: 'Отношения', emoji: '❤️', color: '#f43f5e' },
  { key: 'career', label: 'Карьера', emoji: '💼', color: '#3b82f6' },
  { key: 'learning', label: 'Обучение', emoji: '📚', color: '#8b5cf6' },
  { key: 'travel', label: 'Путешествия', emoji: '✈️', color: '#06b6d4' },
  { key: 'business', label: 'Бизнес', emoji: '🚀', color: '#f97316' },
]

const AREA_MAP = {
  health: ['health', 'workouts', 'water', 'sleep'],
  money: ['finance', 'money', 'personal'],
  love: ['love', 'personal'],
  career: ['work', 'career', 'code'],
  learning: ['study', 'reading', 'personal'],
  travel: ['dream', 'personal'],
  business: ['work', 'money', 'code'],
}

export function computeTreeGrowth(data) {
  const growth = {}
  TREE_AREAS.forEach(a => { growth[a.key] = 0 })

  ;(data.tasks || []).filter(t => t.done).forEach(t => {
    const cat = t.category || 'personal'
    TREE_AREAS.forEach(a => {
      if ((AREA_MAP[a.key] || []).includes(cat)) growth[a.key] += 3
    })
  })

  Object.values(data.habitLogs || {}).flat().forEach(() => {
    growth.health += 0.5
  })

  Object.values(data.waterLog || {}).forEach(g => {
    if (g >= (data.waterGoal || 8)) growth.health += 1
  })

  ;(data.dreams || []).filter(d => d.achieved).forEach(d => {
    const cat = d.category || ''
    if (cat.includes('Финанс')) growth.money += 10
    if (cat.includes('Карьер')) growth.career += 10
    if (cat.includes('Путешеств')) growth.travel += 10
    growth.learning += 2
  })

  ;(data.focusSessions || []).forEach(() => {
    growth.career += 1
    growth.business += 0.5
  })

  const total = Object.values(growth).reduce((a, b) => a + b, 0)
  const level = Math.min(10, Math.floor(total / 50) + 1)
  const stage = level <= 2 ? 'seed' : level <= 4 ? 'sprout' : level <= 6 ? 'sapling' : level <= 8 ? 'tree' : 'bloom'

  return { growth, total, level, stage }
}

export const STAGE_EMOJI = { seed: '🌱', sprout: '🌿', sapling: '🌳', tree: '🌲', bloom: '🌸' }
