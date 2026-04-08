import { describe, expect, test } from 'vitest'

import { useCalendarStore } from './calendar.store'

describe('Store: Hydration', () => {
  test('hydrates stringified local storage dates back to native Date objects', () => {
    // 1. Manually poison local storage with a stringified date (how Zustand persists by default)
    const poisonedState = {
      state: {
        currentDate: '2026-04-05T00:00:00.000Z',
        notes: {},
        selectedRange: { start: null, end: null }
      },
      version: 0
    }
    localStorage.setItem('calendar-storage', JSON.stringify(poisonedState))

    // 2. Force zustand to rehydrate from LocalStorage
    useCalendarStore.persist.rehydrate()

    // 3. Extract the rehydrated date
    const { currentDate } = useCalendarStore.getState()
    
    // 4. Guard against "string pretending to be a date" bugs
    // Make failure explicitly visible
    expect(currentDate instanceof Date).toBe(true)
    
    // Explicitly check for the crash condition that brings down the app
    expect(() => currentDate.getTime()).not.toThrow()
  })
})
