import {
  LayoutDashboard, CalendarDays, CalendarRange, Lightbulb,
  Brain, Star, Music2, Code2, CheckSquare, Flame, Zap,
  BarChart3, Sun, BookOpen, ListChecks, Heart, Target,
  Moon, Wallet, Dumbbell, Droplets, NotebookPen, Sparkles,
  GraduationCap, Briefcase, DollarSign, LayoutGrid, Bot,
  TreePine, Mail, Trophy, Map, Users
} from 'lucide-react'

export const QUICK_LINKS = [
  { to: '/', icon: LayoutDashboard, label: 'Дашборд' },
  { to: '/tasks', icon: CheckSquare, label: 'Задачи' },
  { to: '/habits', icon: Flame, label: 'Привычки' },
  { to: '/week', icon: CalendarDays, label: 'Неделя' },
  { to: '/focus', icon: Zap, label: 'Фокус' },
]

export const MOBILE_TABS = [
  { to: '/', icon: LayoutDashboard, label: 'Главная' },
  { to: '/tasks', icon: CheckSquare, label: 'Задачи' },
  { to: '/habits', icon: Flame, label: 'Привычки' },
  { to: '/week', icon: CalendarDays, label: 'Неделя' },
]

export const NAV_SECTIONS = [
  {
    id: 'ai',
    label: 'AI Life OS',
    defaultOpen: true,
    items: [
      { to: '/ai-coach', icon: Bot, label: 'AI Life OS' },
      { to: '/weekly-review', icon: BarChart3, label: 'Анализ недели' },
      { to: '/life-tree', icon: TreePine, label: 'Дерево жизни' },
      { to: '/dream-map', icon: Map, label: 'Карта мечты' },
    ],
  },
  {
    id: 'main',
    label: 'Главное',
    defaultOpen: true,
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Дашборд' },
      { to: '/stats', icon: BarChart3, label: 'Статистика' },
      { to: '/explore', icon: LayoutGrid, label: 'Все разделы' },
    ],
  },
  {
    id: 'plan',
    label: 'Планирование',
    defaultOpen: true,
    items: [
      { to: '/week', icon: CalendarDays, label: 'Неделя' },
      { to: '/month', icon: CalendarRange, label: 'Месяц' },
      { to: '/tasks', icon: CheckSquare, label: 'Задачи' },
      { to: '/kanban', icon: ListChecks, label: 'Канбан' },
    ],
  },
  {
    id: 'track',
    label: 'Трекеры',
    defaultOpen: true,
    items: [
      { to: '/habits', icon: Flame, label: 'Привычки' },
      { to: '/mood', icon: Heart, label: 'Настроение' },
      { to: '/water', icon: Droplets, label: 'Вода' },
      { to: '/sleep', icon: Moon, label: 'Сон' },
      { to: '/workouts', icon: Dumbbell, label: 'Тренировки' },
      { to: '/routine', icon: Sun, label: 'Рутина' },
    ],
  },
  {
    id: 'grow',
    label: 'Развитие',
    defaultOpen: false,
    items: [
      { to: '/ideas', icon: Lightbulb, label: 'Идеи' },
      { to: '/thoughts', icon: Brain, label: 'Мысли' },
      { to: '/journal', icon: NotebookPen, label: 'Дневник' },
      { to: '/affirmations', icon: Sparkles, label: 'Аффирмации' },
      { to: '/gratitude', icon: Heart, label: 'Благодарность' },
      { to: '/challenges', icon: Trophy, label: 'Челленджи' },
      { to: '/time-capsule', icon: Mail, label: 'Капсула времени' },
      { to: '/adhd', icon: Brain, label: 'ADHD Mode' },
      { to: '/social', icon: Users, label: 'Друзья' },
      { to: '/dreams', icon: Star, label: 'Мечты' },
      { to: '/bucket', icon: Target, label: 'Список желаний' },
      { to: '/reading', icon: BookOpen, label: 'Книги' },
    ],
  },
  {
    id: 'special',
    label: 'Особое',
    defaultOpen: false,
    items: [
      { to: '/balance', icon: Star, label: 'Колесо баланса' },
      { to: '/love', icon: Heart, label: 'Любовь' },
      { to: '/career', icon: Briefcase, label: 'Карьера' },
      { to: '/study', icon: GraduationCap, label: 'Учёба' },
      { to: '/money', icon: DollarSign, label: 'Деньги' },
    ],
  },
  {
    id: 'finance',
    label: 'Финансы',
    defaultOpen: false,
    items: [
      { to: '/finance', icon: Wallet, label: 'Финансы' },
    ],
  },
  {
    id: 'creative',
    label: 'Творчество',
    defaultOpen: false,
    items: [
      { to: '/dance', icon: Music2, label: 'Танцы' },
      { to: '/code', icon: Code2, label: 'Код' },
      { to: '/focus', icon: Zap, label: 'Фокус' },
    ],
  },
]

export function flattenNavItems(sections = NAV_SECTIONS) {
  return sections.flatMap(s => s.items)
}

export function getPageMeta(pathname) {
  const items = flattenNavItems()
  const exact = items.find(i => i.to === pathname)
  if (exact) return exact
  const nested = items
    .filter(i => i.to !== '/')
    .sort((a, b) => b.to.length - a.to.length)
    .find(i => pathname.startsWith(i.to))
  return nested || items[0]
}
