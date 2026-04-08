import { useMemo } from 'react'

import { toDateKey } from '../domain/range.domain'
import { useCalendarStore } from '../store/calendar.store'
import type { CalendarGridCell } from '../types/calendar.types'

export function useCalendarGrid() {
  const currentDate = useCalendarStore((state) => state.currentDate)

  const cells = useMemo<CalendarGridCell[]>(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDayOfMonth = new Date(year, month, 1)
    // Map Sunday (0) to 6, and Monday (1) to 0, Tuesday (2) to 1, etc.
    const firstDayOffset = (firstDayOfMonth.getDay() + 6) % 7
    const firstVisibleDate = new Date(year, month, 1 - firstDayOffset)

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(firstVisibleDate)
      day.setDate(firstVisibleDate.getDate() + index)

      return {
        date: day,
        dateKey: toDateKey(day),
        inCurrentMonth: day.getMonth() === month,
      }
    })
  }, [currentDate])

  return {
    cells,
  }
}
