import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { CalendarStore } from '../types/calendar.types'

function toDate(value: unknown, fallback: Date): Date {
  if (value instanceof Date) {
    return value
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value)
    if (!Number.isNaN(parsed.getTime())) {
      return parsed
    }
  }

  return fallback
}

function toOptionalDate(value: unknown): Date | null {
  if (value == null) {
    return null
  }

  return toDate(value, new Date())
}

export const useCalendarStore = create<CalendarStore>()(
  persist(
    (set) => ({
      currentDate: new Date(),
      selectedRange: {
        start: null,
        end: null,
      },
      notes: {},
      setCurrentDate: (date) => set({ currentDate: date }),
      setSelectedRange: (range) => set({ selectedRange: range }),
      saveNote: (key, value) =>
        set((state) => ({
          notes: {
            ...state.notes,
            [key]: value,
          },
        })),
      deleteNote: (key) =>
        set((state) => {
          const { [key]: _removed, ...nextNotes } = state.notes
          return {
            notes: nextNotes,
          }
        }),
    }),
    {
      name: 'calendar-storage',
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CalendarStore> | undefined

        return {
          ...currentState,
          ...persisted,
          currentDate: toDate(persisted?.currentDate, currentState.currentDate),
          selectedRange: {
            start: toOptionalDate(persisted?.selectedRange?.start),
            end: toOptionalDate(persisted?.selectedRange?.end),
          },
          notes: persisted?.notes ?? currentState.notes,
        }
      },
    },
  ),
)
