import { createContext, useContext, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import DayDetailPanel from '../components/DayDetailPanel'

const DayDetailContext = createContext(null)

export function DayDetailProvider({ children }) {
  const [date, setDate] = useState(null)

  const openDay = useCallback((d) => {
    if (!d) return
    const next = d instanceof Date ? new Date(d) : new Date(String(d).slice(0, 10) + 'T12:00:00')
    if (Number.isNaN(next.getTime())) return
    setDate(next)
  }, [])

  const closeDay = useCallback(() => setDate(null), [])

  return (
    <DayDetailContext.Provider value={{ openDay, closeDay, isOpen: !!date }}>
      {children}
      {date && createPortal(
        <DayDetailPanel date={date} onClose={closeDay} onChangeDay={setDate} />,
        document.body
      )}
    </DayDetailContext.Provider>
  )
}

export function useDayDetail() {
  const ctx = useContext(DayDetailContext)
  if (!ctx) throw new Error('useDayDetail must be used within DayDetailProvider')
  return ctx
}
