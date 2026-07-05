export const MOOD_OPTIONS = [
  { emoji: '😊', label: 'Отлично', score: 5, key: 'great' },
  { emoji: '🙂', label: 'Нормально', score: 4, key: 'ok' },
  { emoji: '😴', label: 'Устал', score: 3, key: 'tired' },
  { emoji: '😔', label: 'Плохо', score: 2, key: 'bad' },
  { emoji: '🔥', label: 'Макс. продуктивность', score: 5, key: 'fire' },
]

export function getMoodRecommendation(score, key) {
  if (key === 'fire' || score >= 5) {
    return {
      taskLimit: 7,
      title: 'День силы',
      message: 'Отличная энергия! Можно взять больше задач и сложные проекты.',
      tips: ['Запланируй 1 большую задачу', 'Добавь фокус-сессию', 'Не забудь про отдых вечером'],
      color: '#f97316',
    }
  }
  if (score >= 4) {
    return {
      taskLimit: 5,
      title: 'Сбалансированный день',
      message: 'Нормальный день — выбери 5 главных задач и двигайся спокойно.',
      tips: ['3 рабочие + 2 личные задачи', 'Отметь привычки', 'Выпей достаточно воды'],
      color: '#22c55e',
    }
  }
  if (score >= 3) {
    return {
      taskLimit: 3,
      title: 'Лёгкий день',
      message: 'Сегодня у тебя низкая энергия. Давай сосредоточимся только на 3 главных задачах.',
      tips: ['Только самое важное', 'Короткие фокус-сессии', 'Больше отдыха — это нормально'],
      color: '#eab308',
    }
  }
  return {
    taskLimit: 2,
    title: 'День заботы',
    message: 'Сегодня береги себя. Максимум 2 простые задачи — остальное может подождать.',
    tips: ['Мягкий режим', 'Прогулка или медитация', 'Режим «Сегодня достаточно»'],
    color: '#8b5cf6',
  }
}

export function getTodayMoodPlan(data, todayKey) {
  return (data.dailyPlans || {})[todayKey] || null
}
