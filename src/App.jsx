import { useRef } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import React from 'react'
import TopBar from './components/TopBar'
import BottomBar from './components/BottomBar'
import QuickActions from './components/QuickActions'
import { DayDetailProvider } from './context/DayDetailContext'
import { AICompanionProvider } from './context/AICompanionContext'
import AICompanionWidget from './components/AICompanionWidget'
import Dashboard from './pages/Dashboard'
import WeekPlanner from './pages/WeekPlanner'
import MonthPlanner from './pages/MonthPlanner'
import Tasks from './pages/Tasks'
import Habits from './pages/Habits'
import Ideas from './pages/Ideas'
import Thoughts from './pages/Thoughts'
import Dreams from './pages/Dreams'
import Dance from './pages/Dance'
import CodeGoals from './pages/CodeGoals'
import Focus from './pages/Focus'
import Stats from './pages/Stats'
import MoodTracker from './pages/MoodTracker'
import Journal from './pages/Journal'
import Affirmations from './pages/Affirmations'
import Sleep from './pages/Sleep'
import Finance from './pages/Finance'
import Workouts from './pages/Workouts'
import WaterTracker from './pages/WaterTracker'
import LifeBalance from './pages/LifeBalance'
import Love from './pages/Love'
import Career from './pages/Career'
import Study from './pages/Study'
import MoneyMindset from './pages/MoneyMindset'
import Kanban from './pages/Kanban'
import Routine from './pages/Routine'
import Gratitude from './pages/Gratitude'
import BucketList from './pages/BucketList'
import Reading from './pages/Reading'
import Explore from './pages/Explore'
import AICoach from './pages/AICoach'
import LifeTree from './pages/LifeTree'
import TimeCapsule from './pages/TimeCapsule'
import Challenges from './pages/Challenges'
import DreamMap from './pages/DreamMap'
import WeeklyReview from './pages/WeeklyReview'
import ADHDMode from './pages/ADHDMode'
import Social from './pages/Social'

window.React = React

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/week" element={<WeekPlanner />} />
      <Route path="/month" element={<MonthPlanner />} />
      <Route path="/tasks" element={<Tasks />} />
      <Route path="/habits" element={<Habits />} />
      <Route path="/mood" element={<MoodTracker />} />
      <Route path="/ideas" element={<Ideas />} />
      <Route path="/thoughts" element={<Thoughts />} />
      <Route path="/dreams" element={<Dreams />} />
      <Route path="/dance" element={<Dance />} />
      <Route path="/code" element={<CodeGoals />} />
      <Route path="/focus" element={<Focus />} />
      <Route path="/stats" element={<Stats />} />
      <Route path="/journal" element={<Journal />} />
      <Route path="/affirmations" element={<Affirmations />} />
      <Route path="/sleep" element={<Sleep />} />
      <Route path="/finance" element={<Finance />} />
      <Route path="/workouts" element={<Workouts />} />
      <Route path="/water" element={<WaterTracker />} />
      <Route path="/balance" element={<LifeBalance />} />
      <Route path="/love" element={<Love />} />
      <Route path="/career" element={<Career />} />
      <Route path="/study" element={<Study />} />
      <Route path="/money" element={<MoneyMindset />} />
      <Route path="/kanban" element={<Kanban />} />
      <Route path="/gratitude" element={<Gratitude />} />
      <Route path="/bucket" element={<BucketList />} />
      <Route path="/reading" element={<Reading />} />
      <Route path="/routine" element={<Routine />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/ai-coach" element={<AICoach />} />
      <Route path="/life-tree" element={<LifeTree />} />
      <Route path="/time-capsule" element={<TimeCapsule />} />
      <Route path="/challenges" element={<Challenges />} />
      <Route path="/dream-map" element={<DreamMap />} />
      <Route path="/weekly-review" element={<WeeklyReview />} />
      <Route path="/adhd" element={<ADHDMode />} />
      <Route path="/social" element={<Social />} />
    </Routes>
  )
}

export default function App() {
  const quickRef = useRef(null)

  return (
    <BrowserRouter>
      <DayDetailProvider>
        <AICompanionProvider>
          <div className="app-shell">
            <div className="app-frame">
              <TopBar />

              <main className="app-content app-scroll has-bottom-bar">
                <AppRoutes />
              </main>

              <BottomBar onQuickAdd={() => quickRef.current?.toggle?.()} />
              <QuickActions ref={quickRef} menuOnly />
              <AICompanionWidget />
            </div>
          </div>
        </AICompanionProvider>
      </DayDetailProvider>
    </BrowserRouter>
  )
}
