import type { DateKey, DateRange } from '../types/calendar.types'

export function isRangeComplete(range: DateRange): boolean {
  return Boolean(range.start && range.end)
}

export function normalizeRange(range: DateRange): DateRange {
  if (!range.start || !range.end || range.start <= range.end) {
    return range
  }

  return {
    start: range.end,
    end: range.start,
  }
}

export function toDateKey(date: Date): DateKey {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}` as DateKey
}

export function getTodayDateKey(): DateKey {
  return toDateKey(new Date())
}

export function fromDateKey(dateKey: DateKey): Date {
  return new Date(`${dateKey}T00:00:00.000Z`)
}

export function isSameDay(left: Date, right: Date): boolean {
  return toDateKey(left) === toDateKey(right)
}

export function formatDateLabel(date: Date | null): string {
  if (!date) {
    return ''
  }

  const isCurrentYear = date.getFullYear() === new Date().getFullYear()

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: isCurrentYear ? undefined : 'numeric',
  }).format(date)
}

/**
 * Expands a range into an array of all Date objects falling within it (inclusive).
 */
export function getDaysInRange(start: Date, end: Date): Date[] {
  const days: Date[] = []
  
  const actualStart = start <= end ? start : end
  const actualEnd = start <= end ? end : start
  
  const current = new Date(actualStart)
  current.setHours(0, 0, 0, 0)
  
  const endNormalized = new Date(actualEnd)
  endNormalized.setHours(0, 0, 0, 0)

  while (current <= endNormalized) {
    days.push(new Date(current))
    current.setDate(current.getDate() + 1)
  }

  return days
}

/**
 * Parses a note storage key (either a single date or a range) into start/end dates.
 */
export function parseRangeKey(key: string): { start: Date; end: Date } {
  const parts = key.split('__')
  const startKey = parts[0] ?? ''
  const endKey = parts[1]
  
  const start = fromDateKey(startKey as DateKey)
  const end = endKey ? fromDateKey(endKey as DateKey) : start
  
  return { start, end }
}
