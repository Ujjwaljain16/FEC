import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useCalendarStore } from '../store/calendar.store'
import { useRangeSelection } from './useRangeSelection'

describe('range selection hook', () => {
  it('normalizes reverse selection through sequence of clicks', () => {
    useCalendarStore.setState({
      currentDate: new Date('2026-04-07'),
      selectedRange: { start: null, end: null },
      notes: {},
    })

    const { result } = renderHook(() => useRangeSelection())

    act(() => {
      // First click: April 10
      result.current.selectDate(new Date('2026-04-10'))
      // Second click: April 5 (earlier, should normalize)
      result.current.selectDate(new Date('2026-04-05'))
    })

    const nextRange = useCalendarStore.getState().selectedRange

    expect(nextRange.start?.toISOString().slice(0, 10)).toBe('2026-04-05')
    expect(nextRange.end?.toISOString().slice(0, 10)).toBe('2026-04-10')
  })

  it('creates a single-day range when the same date is clicked twice', () => {
    useCalendarStore.setState({
      currentDate: new Date('2026-04-07'),
      selectedRange: { start: null, end: null },
      notes: {},
    })

    const { result } = renderHook(() => useRangeSelection())
    const selectedDate = new Date('2026-04-15')

    act(() => {
      result.current.selectDate(selectedDate)
      result.current.selectDate(selectedDate)
    })

    const nextRange = useCalendarStore.getState().selectedRange

    expect(nextRange.start?.toISOString().slice(0, 10)).toBe('2026-04-15')
    expect(nextRange.end?.toISOString().slice(0, 10)).toBe('2026-04-15')
  })
})
