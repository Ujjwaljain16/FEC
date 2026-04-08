import type { FocusEventHandler, KeyboardEventHandler } from 'react'
import { useCallback, useMemo, useState } from 'react'

import { useCalendarStore } from '../store/calendar.store'
import type { CalendarGridCell, DateKey } from '../types/calendar.types'

function resolveFocusKey(cells: CalendarGridCell[], preferredKey: string): DateKey {
  if (cells.some((cell) => cell.dateKey === preferredKey)) {
    return preferredKey as DateKey
  }

  const currentMonthCell = cells.find((cell) => cell.inCurrentMonth)
  if (currentMonthCell) {
    return currentMonthCell.dateKey
  }

  return cells[0]?.dateKey ?? (preferredKey as DateKey)
}

export function useCalendarNavigation(cells: CalendarGridCell[], selectedRangeStart: Date | null) {
  const currentDate = useCalendarStore((state) => state.currentDate)
  const setCurrentDate = useCalendarStore((state) => state.setCurrentDate)

  const goToPreviousMonth = useCallback(() => {
    const next = new Date(currentDate)
    next.setMonth(currentDate.getMonth() - 1)
    setCurrentDate(next)
  }, [currentDate, setCurrentDate])

  const goToNextMonth = useCallback(() => {
    const next = new Date(currentDate)
    next.setMonth(currentDate.getMonth() + 1)
    setCurrentDate(next)
  }, [currentDate, setCurrentDate])

  const [focusedDateKey, setFocusedDateKey] = useState<DateKey>(() => {
    const preferredKey = selectedRangeStart ? (selectedRangeStart.toISOString().split('T')[0] as DateKey) : cells.find((cell) => cell.inCurrentMonth)?.dateKey ?? cells[0]?.dateKey ?? ''
    return resolveFocusKey(cells, preferredKey as DateKey)
  })

  const resolvedFocusedDateKey = useMemo(() => resolveFocusKey(cells, focusedDateKey), [cells, focusedDateKey])

  const onGridFocusCapture = useCallback<FocusEventHandler<HTMLElement>>(
    (event) => {
      const target = event.target as HTMLElement | null
      if (target?.dataset.dateKey) {
        setFocusedDateKey(resolveFocusKey(cells, target.dataset.dateKey))
      }
    },
    [cells],
  )

  const onGridKeyDown = useCallback<KeyboardEventHandler<HTMLElement>>(
    (event) => {
      if (event.key === 'PageDown') {
        event.preventDefault()
        goToNextMonth()
        return
      }
      if (event.key === 'PageUp') {
        event.preventDefault()
        goToPreviousMonth()
        return
      }

      const target = event.target as HTMLElement | null
      const currentKey = target?.dataset.dateKey ?? resolvedFocusedDateKey

      if (!currentKey) {
        return
      }

      const index = cells.findIndex((cell) => cell.dateKey === currentKey)
      if (index < 0) {
        return
      }

      let nextIndex = index
      if (event.key === 'ArrowLeft') {
        nextIndex = Math.max(0, index - 1)
      } else if (event.key === 'ArrowRight') {
        nextIndex = Math.min(cells.length - 1, index + 1)
      } else if (event.key === 'ArrowUp') {
        nextIndex = Math.max(0, index - 7)
      } else if (event.key === 'ArrowDown') {
        nextIndex = Math.min(cells.length - 1, index + 7)
      } else {
        return
      }

      event.preventDefault()
      const nextKey = cells[nextIndex]?.dateKey
      if (!nextKey) {
        return
      }

      setFocusedDateKey(nextKey)
      document.getElementById(nextKey)?.focus()
    },
    [cells, resolvedFocusedDateKey, goToNextMonth, goToPreviousMonth],
  )

  return useMemo(
    () => ({
      goToNextMonth,
      goToPreviousMonth,
      resolvedFocusedDateKey,
      onGridFocusCapture,
      onGridKeyDown,
    }),
    [goToNextMonth, goToPreviousMonth, resolvedFocusedDateKey, onGridFocusCapture, onGridKeyDown],
  )
}
