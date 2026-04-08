export type DateKey = string
export type DayCellMood = 'URGENT' | 'CHILL' | 'DEFAULT'

export interface DateRange {
  start: Date | null
  end: Date | null
}

export interface CalendarGridCell {
  date: Date
  dateKey: DateKey
  inCurrentMonth: boolean
}

export interface DayCellFlags {
  isToday: boolean
  isSelected: boolean
  isRangeStart: boolean
  isRangeEnd: boolean
  isInRange: boolean
  isDisabled: boolean
  hasNote: boolean
  noteCount: number
  mood: DayCellMood
}

export type DayCellFlagsByDateKey = ReadonlyMap<DateKey, DayCellFlags>

export type DayCellVariant = 'today' | 'selected-start' | 'selected-end' | 'selected-single' | 'range' | 'default'
export type DayCellRangeSegment = 'none' | 'start' | 'middle' | 'end' | 'single'

export interface DayCellViewModel {
  dateKey: DateKey
  label: string
  variant: DayCellVariant
  rangeSegment: DayCellRangeSegment
  isToday: boolean
  tabIndex: number
  ariaSelected: boolean
  ariaCurrent: 'date' | undefined
  isDisabled: boolean
  inCurrentMonth: boolean
  isWeekend: boolean
  holiday: { name: string; type: 'major' | 'minor' } | null
  hasNote: boolean
  noteCount: number
  mood: DayCellMood
}

export interface CalendarStoreState {
  currentDate: Date
  selectedRange: DateRange
  notes: Record<string, string>
}

export interface CalendarStoreActions {
  setCurrentDate: (date: Date) => void
  setSelectedRange: (range: DateRange) => void
  saveNote: (key: string, value: string) => void
  deleteNote: (key: string) => void
}

export type CalendarStore = CalendarStoreState & CalendarStoreActions
