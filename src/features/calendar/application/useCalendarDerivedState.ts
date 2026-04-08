import { useMemo } from 'react'

import { getDaysInRange, getTodayDateKey, parseRangeKey, toDateKey } from '../domain/range.domain'
import { analyzeSentiment } from '../domain/sentiment.domain'
import { useCalendarStore } from '../store/calendar.store'
import type { CalendarGridCell, DayCellFlagsByDateKey, DayCellMood } from '../types/calendar.types'

export function useCalendarDerivedState(cells: CalendarGridCell[]) {
  const currentDate = useCalendarStore((state) => state.currentDate)
  const selectedRange = useCalendarStore((state) => state.selectedRange)
  const notes = useCalendarStore((state) => state.notes)

  const todayKey = getTodayDateKey()
  const startTime = useMemo(
    () => (selectedRange.start ? new Date(selectedRange.start).setHours(0, 0, 0, 0) : null),
    [selectedRange.start],
  )
  const endTime = useMemo(
    () => (selectedRange.end ? new Date(selectedRange.end).setHours(0, 0, 0, 0) : null),
    [selectedRange.end],
  )

  /**
   * Precompute an index of all dates that have associated notes.
   * Efficiently expands ranges into O(1) lookup map, tracking count and prevailing mood.
   */
  const notesIndex = useMemo(() => {
    const index = new Map<string, { count: number; mood: DayCellMood }>()

    Object.entries(notes).forEach(([key, noteText]) => {
      if (key === 'unselected') return

      const { start, end } = parseRangeKey(key)
      const days = getDaysInRange(start, end)
      const noteMood = analyzeSentiment(noteText)

      days.forEach((day) => {
        const dKey = toDateKey(day)
        const current = index.get(dKey) || { count: 0, mood: 'DEFAULT' }
        
        // Priority: URGENT > CHILL > DEFAULT
        let nextMood = current.mood
        if (noteMood === 'URGENT' || nextMood === 'URGENT') {
          nextMood = 'URGENT'
        } else if (noteMood === 'CHILL' || nextMood === 'CHILL') {
          nextMood = 'CHILL'
        }

        index.set(dKey, { 
          count: current.count + 1, 
          mood: nextMood 
        })
      })
    })

    return index
  }, [notes])

  const flagsByDateKey = useMemo<DayCellFlagsByDateKey>(() => {
    const next = new Map()

    const strictStart = startTime && endTime && startTime > endTime ? endTime : startTime
    const strictEnd = startTime && endTime && startTime > endTime ? startTime : endTime

    cells.forEach((cell) => {
      const dateTime = new Date(cell.date).setHours(0, 0, 0, 0)

      const isRangeStart = Boolean(strictStart && dateTime === strictStart)
      const isRangeEnd = Boolean(strictEnd && dateTime === strictEnd)
      const isSelected = dateTime === strictStart || dateTime === strictEnd
      const isInRange = Boolean(strictStart && strictEnd && dateTime > strictStart && dateTime < strictEnd)
      
      const noteInfo = notesIndex.get(cell.dateKey) || { count: 0, mood: 'DEFAULT' }

      next.set(cell.dateKey, {
        isToday: cell.dateKey === todayKey,
        isSelected,
        isRangeStart,
        isRangeEnd,
        isInRange,
        isDisabled: false,
        hasNote: noteInfo.count > 0,
        noteCount: noteInfo.count,
        mood: noteInfo.mood,
      })
    })

    return next
  }, [cells, endTime, startTime, todayKey, notesIndex])

  return useMemo(
    () => ({
      currentMonth: currentDate.getMonth() + 1,
      currentYear: currentDate.getFullYear(),
      hasActiveRange: Boolean(selectedRange.start && selectedRange.end),
      flagsByDateKey,
    }),
    [currentDate, flagsByDateKey, selectedRange.end, selectedRange.start],
  )
}
