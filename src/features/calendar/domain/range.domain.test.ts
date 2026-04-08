import { describe, expect, test } from 'vitest'

import { getDaysInRange, parseRangeKey, toDateKey } from './range.domain'

describe('Domain: Range Logic', () => {
  test('normalizes a backwards date selection properly', () => {
    // User clicked April 10th, then April 5th.
    const start = new Date('2026-04-10T00:00:00')
    const end = new Date('2026-04-05T00:00:00')
    
    // The system must intelligently flip the bounds and return 6 day intervals.
    const days = getDaysInRange(start, end)
    
    expect(days).toHaveLength(6)
    expect(days.at(0)?.getDate()).toBe(5) // April 5th is strictly the start
    expect(days.at(5)?.getDate()).toBe(10) // April 10th is strictly the end
  })

  test('handles same day selection', () => {
    const start = new Date('2026-04-10T00:00:00')
    const end = new Date('2026-04-10T00:00:00')
    
    const days = getDaysInRange(start, end)
    expect(days).toHaveLength(1)
    expect(days.at(0)?.getDate()).toBe(10)
  })

  test('parses range key correctly', () => {
    const key = '2026-04-05__2026-04-10'
    const parsed = parseRangeKey(key)

    expect(parsed.start.getDate()).toBe(5)
    expect(parsed.end.getDate()).toBe(10)
  })

  test('toDateKey normalizes date cleanly', () => {
    const d = new Date('2026-11-05T12:00:00')
    expect(toDateKey(d)).toBe('2026-11-05')
  })
})
