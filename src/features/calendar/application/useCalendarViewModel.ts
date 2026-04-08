import type { CSSProperties } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { CALENDAR_LABELS, MONTH_LABELS, WEEKDAY_LABELS } from '../constants/calendar.constants'
import { SPECIAL_OBSERVANCES } from '../constants/holidays'
import { MONTH_THEMES } from '../constants/monthThemes'
import { fromDateKey, toDateKey } from '../domain/range.domain'
import type { CalendarGridCell, DateKey, DayCellFlagsByDateKey, DayCellVariant, DayCellViewModel } from '../types/calendar.types'
import { useCalendar } from './useCalendar'
import { useCalendarDerivedState } from './useCalendarDerivedState'
import { useCalendarGrid } from './useCalendarGrid'
import { useCalendarNavigation } from './useCalendarNavigation'
import { useCalendarUI } from './useCalendarUI'
import { useHolidays } from './useHolidays'
import { useRangeSelection } from './useRangeSelection'

const DEFAULT_THEME = {
  primary: '31 143 95',
  accent: '242 153 74',
}

type ThemeColors = typeof DEFAULT_THEME
type MonthTheme = ThemeColors & { image: string; fallbackImage: string }

const FLIP_DURATION = 250 // matches CSS transition duration
export function useCalendarViewModel() {
  const { currentDate, currentDateLabel, setCurrentDate } = useCalendar()
  const { selectedRange, selectedRangeLabel, selectionHint, selectDate, clearSelection } = useRangeSelection()
  const { cells } = useCalendarGrid()
  const { currentMonth, currentYear, hasActiveRange, flagsByDateKey } = useCalendarDerivedState(cells)
  const { holidays, isLoading: isHolidaysLoading } = useHolidays(currentYear)

  const { monthPickerRef, monthPickerButtonRef, isMonthPickerOpen, setIsMonthPickerOpen, onToggleMonthPicker } = useCalendarUI()
  const {
    resolvedFocusedDateKey,
    onGridFocusCapture,
    onGridKeyDown,
    goToNextMonth: navGoToNextMonth,
    goToPreviousMonth: navGoToPreviousMonth,
  } = useCalendarNavigation(cells, selectedRange.start)

  const [flipState, setFlipState] = useState<'idle' | 'out' | 'in'>('idle')
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Shared sequencer for the page-flip animation: out → action → in.
  // Captures timer so stale callbacks can't fire if the component unmounts mid-flip.
  const runFlip = useCallback(
    (action: () => void) => {
      if (flipState !== 'idle') return
      if (flipTimerRef.current !== null) clearTimeout(flipTimerRef.current)
      setFlipState('out')
      flipTimerRef.current = setTimeout(() => {
        action()
        setFlipState('in')
        flipTimerRef.current = null
      }, FLIP_DURATION)
    },
    [flipState],
  )

  // Transition 'in' → 'idle' once the entry animation completes
  useEffect(() => {
    if (flipState === 'in') {
      const timer = setTimeout(() => setFlipState('idle'), FLIP_DURATION)
      return () => clearTimeout(timer)
    }
  }, [flipState])

  // Prevent stale setFlipState from firing after unmount
  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) clearTimeout(flipTimerRef.current)
    }
  }, [])

  const goToNextMonth = useCallback(() => runFlip(navGoToNextMonth), [runFlip, navGoToNextMonth])
  const goToPreviousMonth = useCallback(() => runFlip(navGoToPreviousMonth), [runFlip, navGoToPreviousMonth])

  const { dayCellViewModels } = useCalendarCellViewModels(
    cells,
    flagsByDateKey,
    resolvedFocusedDateKey,
    holidays,
  )

  const [pickerYear, setPickerYear] = useState(currentDate.getFullYear())

  const activeMonthTheme = useMemo<MonthTheme>(() => {
    return MONTH_THEMES[currentMonth - 1] ?? { image: '', fallbackImage: '', ...DEFAULT_THEME }
  }, [currentMonth])

  const nextMonthTheme = useMemo<MonthTheme>(() => {
    return MONTH_THEMES[currentMonth % MONTH_THEMES.length] ?? activeMonthTheme
  }, [activeMonthTheme, currentMonth])

  // Eagerly preload the next month's hero image to avoid a visible flash on navigation
  useEffect(() => {
    if (!nextMonthTheme.image) return
    const img = new Image()
    img.src = nextMonthTheme.image
    return () => {
      img.src = '' // abandon if month changes again before load completes
    }
  }, [nextMonthTheme.image])

  // Reset picker year when the dropdown closes so it shows the current year on reopen.
  // setPickerYear here is intentional: syncs local picker state to currentDate on close.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!isMonthPickerOpen) setPickerYear(currentDate.getFullYear())
  }, [currentDate, isMonthPickerOpen])

  const noteKey = useMemo(() => {
    const start = selectedRange.start ? toDateKey(selectedRange.start) : null
    const end = selectedRange.end ? toDateKey(selectedRange.end) : null
    if (start && end) return `${start}__${end}`
    if (start) return start
    return 'unselected'
  }, [selectedRange.end, selectedRange.start])

  const monthBadgeLabel = useMemo(
    () => `${MONTH_LABELS[currentMonth - 1]} ${currentYear}`,
    [currentMonth, currentYear],
  )

  const selectedHoliday = useMemo(() => {
    if (!selectedRange.start) return null
    const key = toDateKey(selectedRange.start)
    const allHolidays = { ...holidays, ...SPECIAL_OBSERVANCES } as Record<DateKey, { name: string; type: 'major' | 'minor' }>
    return allHolidays[key] ?? null
  }, [selectedRange.start, holidays])

  const monthPickerOptions = useMemo(
    () =>
      MONTH_LABELS.map((label, index) => ({
        index,
        label,
        isCurrent: currentYear === pickerYear && currentMonth === index + 1,
      })),
    [currentMonth, currentYear, pickerYear],
  )

  const selectedNoteLabel = useMemo(
    () =>
      noteKey === 'unselected'
        ? 'Select a date or range to attach a note'
        : noteKey.replace('__', ' - '),
    [noteKey],
  )

  const themeStyles = useMemo(
    () => ({ '--calendar-primary': activeMonthTheme.primary, '--calendar-accent': activeMonthTheme.accent }) as CSSProperties,
    [activeMonthTheme],
  )
  const heroOverlayStyle = useMemo(
    () => ({ backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.22) 45%, transparent 100%)` }) as CSSProperties,
    [],
  )
  const heroContainerStyle = useMemo(
    () => ({ backgroundImage: `linear-gradient(135deg, rgb(${activeMonthTheme.primary} / 0.2) 0%, rgb(${activeMonthTheme.accent} / 0.14) 48%, rgb(255 255 255 / 0.02) 100%)` }) as CSSProperties,
    [activeMonthTheme.accent, activeMonthTheme.primary],
  )
  const monthBadgeStyle = useMemo(
    () => ({
      backgroundColor: 'rgba(255,255,255,0.18)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderColor: 'rgba(255,255,255,0.32)',
      color: '#ffffff',
      textShadow: '0 1px 3px rgba(0,0,0,0.35)',
    }) as CSSProperties,
    [],
  )

  const heroImage = activeMonthTheme.image
  const heroFallbackImage = activeMonthTheme.fallbackImage
  const heroImageKey = `${currentYear}-${currentMonth}`

  const onDaySelect = useCallback(
    (dateKey: DateKey) => selectDate(fromDateKey(dateKey)),
    [selectDate],
  )

  const onMonthPickerPreviousYear = useCallback(() => setPickerYear((y) => y - 1), [])
  const onMonthPickerNextYear = useCallback(() => setPickerYear((y) => y + 1), [])

  const onMonthPickerSelectMonth = useCallback(
    (monthIndex: number) => {
      const currentDay = currentDate.getDate()
      // Clamp day to avoid landing on an invalid date (e.g. Mar 31 → Feb 28)
      const daysInTargetMonth = new Date(pickerYear, monthIndex + 1, 0).getDate()
      const safeDay = Math.min(currentDay, daysInTargetMonth)
      const nextDate = new Date(currentDate)
      nextDate.setFullYear(pickerYear, monthIndex, safeDay)

      runFlip(() => {
        setCurrentDate(nextDate)
        setIsMonthPickerOpen(false)
        monthPickerButtonRef.current?.focus()
      })
    },
    [currentDate, pickerYear, setCurrentDate, setIsMonthPickerOpen, monthPickerButtonRef, runFlip],
  )

  const gridProps = useMemo(
    () => ({
      role: 'grid' as const,
      'aria-label': 'Calendar dates',
      onFocusCapture: onGridFocusCapture,
      onKeyDown: onGridKeyDown,
    }),
    [onGridFocusCapture, onGridKeyDown],
  )

  return useMemo(
    () => ({
      currentDateLabel,
      heroImage,
      heroFallbackImage,
      heroImageKey,
      selectedRangeLabel,
      selectionHint,
      monthBadgeLabel,
      weekdayLabels: WEEKDAY_LABELS,
      currentMonth,
      currentYear,
      hasActiveRange,
      dayCellViewModels,
      themeStyles,
      heroContainerStyle,
      heroOverlayStyle,
      monthBadgeStyle,
      gridProps,
      onDaySelect,
      isMonthPickerOpen,
      pickerYear,
      monthPickerOptions,
      onToggleMonthPicker,
      onMonthPickerPreviousYear,
      onMonthPickerNextYear,
      onMonthPickerSelectMonth,
      monthPickerRef,
      monthPickerButtonRef,
      onClearSelection: clearSelection,
      clearSelectionLabel: CALENDAR_LABELS.clearSelectionLabel,
      selectedNoteLabel,
      isHolidaysLoading,
      selectedHoliday,
      noteKey,
      goToNextMonth,
      goToPreviousMonth,
      flipState,
    }),
    [
      currentDateLabel, heroImage, heroFallbackImage, heroImageKey, currentMonth, currentYear,
      dayCellViewModels, gridProps, hasActiveRange, heroOverlayStyle, monthBadgeLabel,
      monthBadgeStyle, isMonthPickerOpen, monthPickerButtonRef, monthPickerOptions,
      monthPickerRef, clearSelection, onMonthPickerNextYear, onMonthPickerPreviousYear,
      onMonthPickerSelectMonth, onDaySelect, onToggleMonthPicker, pickerYear,
      selectedNoteLabel, selectedRangeLabel, selectionHint, themeStyles, heroContainerStyle,
      isHolidaysLoading, selectedHoliday, noteKey, goToNextMonth, goToPreviousMonth, flipState,
    ],
  )
}

function useCalendarCellViewModels(
  cells: CalendarGridCell[],
  flagsByDateKey: DayCellFlagsByDateKey,
  resolvedFocusedDateKey: DateKey,
  apiHolidays: Record<DateKey, { name: string; type: 'major' | 'minor' }>,
) {
  const dayCellViewModels = useMemo<DayCellViewModel[]>(() => {
    const allHolidays = { ...apiHolidays, ...SPECIAL_OBSERVANCES } as Record<DateKey, { name: string; type: 'major' | 'minor' }>
    return cells.map((cell) => {
      const flags = flagsByDateKey.get(cell.dateKey)
      const variant = resolveVariant(flags)
      const ariaSelected =
        variant === 'selected-start' ||
        variant === 'selected-end' ||
        variant === 'selected-single' ||
        variant === 'range'
      const ariaCurrent = variant === 'today' ? 'date' : undefined

      return {
        dateKey: cell.dateKey,
        label: String(cell.date.getDate()),
        variant,
        rangeSegment: resolveRangeSegment(variant),
        isToday: Boolean(flags?.isToday),
        isWeekend: cell.date.getDay() === 0 || cell.date.getDay() === 6,
        holiday: allHolidays[cell.dateKey] ?? null,
        tabIndex: cell.dateKey === resolvedFocusedDateKey ? 0 : -1,
        ariaSelected,
        ariaCurrent,
        isDisabled: flags?.isDisabled ?? false,
        inCurrentMonth: cell.inCurrentMonth,
        hasNote: flags?.hasNote ?? false,
        noteCount: flags?.noteCount ?? 0,
        mood: flags?.mood ?? 'DEFAULT',
      }
    })
  }, [cells, flagsByDateKey, resolvedFocusedDateKey, apiHolidays])

  return { dayCellViewModels }
}

function resolveVariant(
  flags: { isToday: boolean; isRangeStart: boolean; isRangeEnd: boolean; isInRange: boolean } | undefined,
): DayCellVariant {
  if (flags?.isRangeStart && flags?.isRangeEnd) return 'selected-single'
  if (flags?.isRangeStart) return 'selected-start'
  if (flags?.isRangeEnd) return 'selected-end'
  if (flags?.isInRange) return 'range'
  if (flags?.isToday) return 'today'
  return 'default'
}

function resolveRangeSegment(variant: DayCellVariant) {
  if (variant === 'selected-single') return 'single'
  if (variant === 'selected-start') return 'start'
  if (variant === 'selected-end') return 'end'
  if (variant === 'range') return 'middle'
  return 'none'
}
