import { memo } from 'react'

import type { DateKey, DayCellMood, DayCellVariant } from '../types/calendar.types'

interface DayCellProps {
  dateKey: DateKey
  label: string
  variant: DayCellVariant
  isToday: boolean
  tabIndex: number
  ariaSelected: boolean
  ariaCurrent: 'date' | undefined
  isDisabled: boolean
  inCurrentMonth: boolean
  isWeekend: boolean
  holiday: { name: string; type: 'major' | 'minor' } | null
  hasNote: boolean
  mood: DayCellMood
  onSelect: (dateKey: DateKey) => void
}

function DayCellComponent({
  dateKey,
  label,
  variant,
  isToday,
  tabIndex,
  ariaSelected,
  ariaCurrent,
  isDisabled,
  inCurrentMonth,
  isWeekend,
  holiday,
  hasNote,
  mood,
  onSelect,
}: DayCellProps) {
  const moodVariantClass =
    mood === 'URGENT'
      ? 'shadow-[0_0_15px_rgba(var(--calendar-primary),0.3)] ring-1 ring-primary/40'
      : mood === 'CHILL'
        ? 'blur-[0.3px] opacity-90'
        : ''

  const ambientNoteClass =
    hasNote && (variant === 'default' || variant === 'today')
      ? mood === 'URGENT'
        ? 'bg-primary/10 animate-pulse-slow'
        : mood === 'CHILL'
          ? 'bg-primary/5 blur-[0.2px]'
          : 'bg-primary/5'
      : ''

  const variantClass =
    variant === 'selected-start' || variant === 'selected-end' || variant === 'selected-single'
      ? `text-primary-900 before:absolute before:inset-[-2px_0] before:bg-primary before:opacity-[0.35] before:mix-blend-multiply before:-z-10 before:scale-y-[0.85] before:-rotate-1`
      : variant === 'today'
        ? 'bg-black/[0.04] text-primary-700 font-bold'
        : variant === 'range'
          ? `text-primary-800 before:absolute before:inset-[-2px_0] before:bg-primary before:opacity-[0.15] before:mix-blend-multiply before:-z-10 before:scale-y-[0.85]`
          : isWeekend || holiday
            ? hasNote
              ? 'text-primary-900/80'
              : 'bg-black/[0.01] text-primary-900/80'
            : 'text-muted'

  const monthClass = inCurrentMonth ? '' : ' opacity-40'
  const todayHighlightClass = isToday ? 'font-extrabold underline decoration-primary/60 underline-offset-2' : ''
  const interactionClass =
    variant === 'default' || variant === 'today'
      ? 'hover:bg-black/5 hover:-translate-y-0.5 transition-transform'
      : 'active:scale-95 transition-transform'

  return (
    <div className={`relative border-r border-b border-black/10 ${isWeekend ? 'bg-primary/[0.025]' : ''}`}>
      <button
        type="button"
        role="gridcell"
        id={dateKey}
        tabIndex={tabIndex}
        aria-selected={ariaSelected}
        aria-current={ariaCurrent}
        data-date-key={dateKey}
        className={`relative z-10 flex min-h-[56px] w-full items-center justify-center text-sm font-medium outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 touch-manipulation ${interactionClass} ${variantClass} ${todayHighlightClass} ${monthClass} ${moodVariantClass} ${ambientNoteClass}`}
        disabled={isDisabled}
        onClick={() => onSelect(dateKey)}
        aria-label={`Select ${dateKey}`}
        title={hasNote ? `Note saved (Mood: ${mood})` : undefined}
      >
        <span className="relative">
          {label}
        </span>
        {holiday && (
          <div className="absolute bottom-1.5 flex w-full flex-col items-center">
            {holiday.type === 'major' ? (
              <span
                className="h-[2px] w-4 rounded-full bg-primary/80 transition-all duration-300 group-active:scale-x-125"
                title={holiday.name}
              />
            ) : (
              <span
                className="h-1.5 w-1.5 rounded-full bg-primary/60 shadow-[0_0_6px_rgba(var(--calendar-primary),0.3)] transition-all duration-300 group-active:scale-125"
                title={holiday.name}
              />
            )}
          </div>
        )}
      </button>
    </div>
  )
}

export const DayCell = memo(DayCellComponent)
