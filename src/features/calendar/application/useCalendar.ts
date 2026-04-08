import { useMemo } from 'react'

import { formatDateLabel } from '../domain/range.domain'
import { useCalendarStore } from '../store/calendar.store'

export function useCalendar() {
  const currentDate = useCalendarStore((state) => state.currentDate)
  const setCurrentDate = useCalendarStore((state) => state.setCurrentDate)
  const notes = useCalendarStore((state) => state.notes)
  const saveNote = useCalendarStore((state) => state.saveNote)
  const deleteNote = useCalendarStore((state) => state.deleteNote)

  const currentDateLabel = formatDateLabel(new Date())

  return useMemo(
    () => ({
      currentDate,
      currentDateLabel,
      setCurrentDate,
      notes,
      saveNote,
      deleteNote,
    }),
    [currentDate, currentDateLabel, setCurrentDate, notes, saveNote, deleteNote],
  )
}
