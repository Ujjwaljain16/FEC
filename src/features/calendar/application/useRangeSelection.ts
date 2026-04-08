import { useCallback, useMemo } from 'react'

import { formatDateLabel, isSameDay, normalizeRange } from '../domain/range.domain'
import { useCalendarStore } from '../store/calendar.store'

export function useRangeSelection() {
  const selectionHint = 'Choose a date or range to begin'
  const selectedRange = useCalendarStore((state) => state.selectedRange)
  const setSelectedRange = useCalendarStore((state) => state.setSelectedRange)

  const selectDate = useCallback(
    (date: Date): void => {
      const activeRange = useCalendarStore.getState().selectedRange

      if (!activeRange.start || activeRange.end) {
        setSelectedRange({ start: date, end: null })
        return
      }

      if (isSameDay(activeRange.start, date)) {
        setSelectedRange({ start: date, end: date })
        return
      }

      setSelectedRange(normalizeRange({ start: activeRange.start, end: date }))
    },
    [setSelectedRange],
  )

  const clearSelection = useCallback((): void => {
    setSelectedRange({ start: null, end: null })
  }, [setSelectedRange])

  const selectedRangeLabel = useMemo(() => {
    const startLabel = formatDateLabel(selectedRange.start)
    const endLabel = formatDateLabel(selectedRange.end)

    if (!startLabel) {
      return selectionHint
    }

    if (!endLabel) {
      return startLabel
    }

    return `${startLabel} - ${endLabel}`
  }, [selectedRange.end, selectedRange.start, selectionHint])

  return useMemo(
    () => ({
      selectedRange,
      selectedRangeLabel,
      selectionHint,
      selectDate,
      clearSelection,
    }),
    [clearSelection, selectDate, selectedRange, selectedRangeLabel, selectionHint],
  )
}
