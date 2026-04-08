export const CALENDAR_LABELS = {
  title: 'Calendar Module',
  description: 'Plan your schedule and capture important notes with ease.',
  currentDatePrefix: 'Today:',
  selectedRangePrefix: 'Selected range:',
  clearSelectionLabel: 'Clear selection',
} as const

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

export const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export const CALENDAR_LIMITS = {
  maxNoteLength: 1000,
} as const
