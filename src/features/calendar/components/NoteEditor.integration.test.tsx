import { act, fireEvent,render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { useCalendarStore } from '../store/calendar.store'
import { NoteEditor } from './NoteEditor'

// Mock the performance barrier
vi.mock('./CalendarGrid', () => ({
  CalendarGrid: vi.fn(() => <div>Mocked Grid</div>)
}))

describe('Integration: NoteEditor', () => {
  test('strictly debounces keystrokes and saves to global store only after 240ms', async () => {
    vi.useFakeTimers()
    
    // Clear out the store first
    useCalendarStore.getState().deleteNote('2026-04-05')

    render(<NoteEditor noteKey="2026-04-05" selectedNoteLabel="April 5" currentYear={2026} currentMonth={4} selectionHint="Select date" />)

    const textarea = screen.getByPlaceholderText(/Capture planning context/i)
    
    act(() => {
      fireEvent.change(textarea, { target: { value: 'Meeting at noon' } })
    })
    
    // User explicitly has to trigger a save once it is enabled
    const saveButton = screen.getByRole('button', { name: /Save note/i })
    expect(saveButton).not.toBeDisabled()
    
    act(() => {
      fireEvent.click(saveButton)
    })
    
    // Zustand store should NOT have the note yet (debounce hasn't fired)
    expect(useCalendarStore.getState().notes['2026-04-05']).toBeUndefined()

    // Fast-forward to 1ms BEFORE debounce triggers (The Boundary Check)
    vi.advanceTimersByTime(239)
    expect(useCalendarStore.getState().notes['2026-04-05']).toBeUndefined()

    // Fast-forward exact remaining debounce time
    vi.advanceTimersByTime(1)

    // Verify Zustand was correctly mutated
    expect(useCalendarStore.getState().notes['2026-04-05']).toEqual('Meeting at noon')
    
    vi.useRealTimers()
  })
})
