import { fireEvent,render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { useCalendarStore } from '../store/calendar.store'
import { CalendarFeature } from './CalendarFeature'
import { CalendarGrid } from './CalendarGrid'

// Mock the CalendarGrid to track renders.
// CalendarGrid is wrapped in React.memo, so actual.CalendarGrid is a memo object,
// not a plain function. We extract the inner render fn via .type to pass to vi.fn().
vi.mock('./CalendarGrid', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./CalendarGrid')>()
  const inner = actual.CalendarGrid as unknown as { type: (...args: unknown[]) => unknown }
  const renderFn = typeof inner.type === 'function' ? inner.type : actual.CalendarGrid
  return {
    ...actual,
    CalendarGrid: vi.fn(renderFn),
  }
})

describe('Integration: CalendarFeature', () => {
  test('typing in NoteEditor does not cascade renders to CalendarGrid', async () => {
    const user = userEvent.setup()
    
    // Clear out the store first
    useCalendarStore.getState().deleteNote('2026-04-05')

    render(<CalendarFeature />)
    
    // Select a day so NoteEditor mounts fully mapped
    await user.click(screen.getByRole('gridcell', { name: /Select 2026-04-05/i }))
    
    const initialRenderCount = vi.mocked(CalendarGrid).mock.calls.length
    const textarea = screen.getByPlaceholderText(/Capture planning context/i)
    fireEvent.change(textarea, { target: { value: 'A' } })
    fireEvent.change(textarea, { target: { value: 'B' } })
    fireEvent.change(textarea, { target: { value: 'C' } })

    // The grid should STILL only have been rendered the initial times, despite 3 keystrokes in the sibling component.
    // The exact count might bump by 1 due to focus state, but it will NOT cascade by 3 (once per keystroke).
    expect(vi.mocked(CalendarGrid).mock.calls.length).toBeLessThanOrEqual(initialRenderCount + 1)  
  })

  test('renders visually correct state when selecting a backwards date range', async () => {
    // Fast forward testing date to ensure we are rendering April 2026 out of the box
    useCalendarStore.getState().setCurrentDate(new Date('2026-04-01T00:00:00'))
    useCalendarStore.getState().setSelectedRange({ start: null, end: null })
    
    render(<CalendarFeature />)
    const user = userEvent.setup({ delay: null })
    
    // User clicked April 10th, then April 5th.
    await user.click(screen.getByRole('gridcell', { name: /Select 2026-04-10/i }))
    await user.click(screen.getByRole('gridcell', { name: /Select 2026-04-05/i }))
    
    // DayCell.tsx adds an `aria-selected=true` when visually highlighted in a range or single selection.
    // Let's count them!
    const selectedCells = screen.getAllByRole('gridcell').filter(btn => btn.getAttribute('aria-selected') === 'true')
    
    // 6 cells should be highlighted (April 5, 6, 7, 8, 9, 10).
    expect(selectedCells).toHaveLength(6)
  })
})
