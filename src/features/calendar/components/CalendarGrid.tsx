import type { ReactElement } from 'react'
import { memo } from 'react'

import type { DateKey, DayCellViewModel } from '../types/calendar.types'
import { DayCell } from './DayCell'

interface CalendarGridProps {
  dayCellViewModels: DayCellViewModel[]
  weekdayLabels: readonly string[]
  gridProps: {
    role: 'grid'
    'aria-label': string
    onFocusCapture: React.FocusEventHandler<HTMLElement>
    onKeyDown: React.KeyboardEventHandler<HTMLElement>
  }
  onDaySelect: (dateKey: DateKey) => void
}

function CalendarGridComponent({ dayCellViewModels, weekdayLabels, gridProps, onDaySelect }: CalendarGridProps): ReactElement {
  return (
    <div {...gridProps} className="grid w-full grid-cols-7 border-l border-t border-black/10 text-center">
      {weekdayLabels.map((day, index) => (
        <span 
          key={day} 
          className={`bg-surface-elevated border-r border-b border-black/10 pb-2 pt-3 text-[10px] font-bold uppercase tracking-widest transition-colors sm:text-xs ${
            index >= 5 ? 'text-primary-600' : 'text-muted/40'
          }`}
        >
          {day}
        </span>
      ))}

      {dayCellViewModels.map((vm) => (
        <DayCell
          key={vm.dateKey}
          dateKey={vm.dateKey}
          label={vm.label}
          variant={vm.variant}
          isToday={vm.isToday}
          isWeekend={vm.isWeekend}
          tabIndex={vm.tabIndex}
          ariaSelected={vm.ariaSelected}
          ariaCurrent={vm.ariaCurrent}
          isDisabled={vm.isDisabled}
          inCurrentMonth={vm.inCurrentMonth}
          holiday={vm.holiday}
          hasNote={vm.hasNote}
          mood={vm.mood}
          onSelect={onDaySelect}
        />
      ))}
    </div>
  )
}

export const CalendarGrid = memo(CalendarGridComponent)
