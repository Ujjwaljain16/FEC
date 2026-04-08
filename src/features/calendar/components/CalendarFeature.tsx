import type { ReactElement } from 'react'
import { useEffect, useRef, useState } from 'react'

import { CALENDAR_LABELS, useCalendarViewModel } from '@/features/calendar'

import { CalendarGrid } from './CalendarGrid'
import { NoteEditor } from './NoteEditor'

export function CalendarFeature(): ReactElement {
  const {
    currentDateLabel,
    dayCellViewModels,
    clearSelectionLabel,
    heroImage,
    heroFallbackImage,
    heroImageKey,
    gridProps,
    heroContainerStyle,
    heroOverlayStyle,
    isMonthPickerOpen,
    monthBadgeLabel,
    monthBadgeStyle,
    monthPickerButtonRef,
    monthPickerOptions,
    monthPickerRef,
    onClearSelection,
    onDaySelect,
    onMonthPickerNextYear,
    onMonthPickerPreviousYear,
    onMonthPickerSelectMonth,
    onToggleMonthPicker,
    pickerYear,
    selectedNoteLabel,
    selectedRangeLabel,
    selectionHint,
    themeStyles,
    weekdayLabels,
    selectedHoliday,
    currentYear,
    currentMonth,
    noteKey,
    goToNextMonth,
    goToPreviousMonth,
    flipState,
    isHolidaysLoading,
    hasActiveRange,
  } = useCalendarViewModel()

  const [displayHero, setDisplayHero] = useState({
    current: heroImage,
    isTransitioning: false,
  })

  const touchStartX = useRef<number | null>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    if (flipState !== 'idle') {
      touchStartX.current = null
      return
    }
    const touchEndX = e.changedTouches[0]?.clientX
    if (touchEndX === undefined) {
      touchStartX.current = null
      return
    }
    const distance = touchStartX.current - touchEndX

    if (distance > 50) goToNextMonth()
    else if (distance < -50) goToPreviousMonth()

    touchStartX.current = null
  }

  const handleTouchCancel = () => {
    touchStartX.current = null
  }

  if (heroImage !== displayHero.current) {
    setDisplayHero({ current: heroImage, isTransitioning: true })
  }

  useEffect(() => {
    if (displayHero.isTransitioning) {
      const timer = setTimeout(() => {
        setDisplayHero((prev) => ({ ...prev, isTransitioning: false }))
      }, 500)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [displayHero.isTransitioning])

  const handleHeroError = () => {
    if (displayHero.current !== heroFallbackImage) {
      setDisplayHero((prev) => ({ ...prev, current: heroFallbackImage }))
    }
  }

  const flipClass =
    flipState === 'out'
      ? 'animate-lift-out pointer-events-none'
      : flipState === 'in'
        ? 'animate-lift-in'
        : ''

  return (
    <section
      className="space-y-6 animate-fade-in relative z-0"
      style={themeStyles}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' && e.altKey) goToPreviousMonth()
        if (e.key === 'ArrowRight' && e.altKey) goToNextMonth()
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none drop-shadow-md">
        <svg width="24" height="32" viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-90">
          <path d="M12 4C14.2091 4 16 5.79086 16 8C16 10.2091 14.2091 12 12 12C9.79086 12 8 10.2091 8 8C8 5.79086 9.79086 4 12 4Z" fill="#1A1A1A" fillOpacity="0.8"/>
          <path d="M12 0C14.2091 0 16 1.79086 16 4C16 6.20914 14.2091 8 12 8C9.79086 8 8 6.20914 8 4C8 1.79086 9.79086 0 12 0Z" fill="#333" fillOpacity="0.6"/>
          <rect x="11" y="8" width="2" height="12" fill="#E5E7EB"/>
          <path d="M10 20C10 18.8954 10.8954 18 12 18C13.1046 18 14 18.8954 14 20V32H10V20Z" fill="#9CA3AF"/>
        </svg>
      </div>

      <div className={`bg-surface paper-texture physical-shadow rounded-3xl overflow-hidden transition-all duration-300 ${flipClass}`}>
        <header className="relative overflow-visible border-b border-white/20">
          <div className="rounded-3xl bg-gradient-to-br from-white/10 to-white/5 p-[2px]">
            <div className="relative overflow-hidden rounded-[22px]" style={heroContainerStyle}>
              <img
                key={heroImageKey}
                src={displayHero.current}
                alt={`${monthBadgeLabel} calendar hero`}
                loading="lazy"
                onError={handleHeroError}
                className={`h-40 w-full object-cover object-center opacity-95 transition-opacity duration-500 ease-out sm:h-52 lg:h-56 ${
                  displayHero.isTransitioning ? 'animate-fade-in' : ''
                }`}
              />
              <div className="absolute inset-0 bg-black/25" />
              <div className="absolute inset-0" style={heroOverlayStyle} />
              <div className="absolute inset-x-0 top-0 h-px bg-white/40" />
            </div>
          </div>

          <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-8">
            <div className="relative lg:inline-block">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToPreviousMonth}
                  disabled={flipState !== 'idle'}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/40 disabled:opacity-40"
                  style={{ backdropFilter: 'blur(8px)' }}
                >
                  ←
                </button>

                <button
                  ref={monthPickerButtonRef}
                  type="button"
                  onClick={onToggleMonthPicker}
                  aria-expanded={isMonthPickerOpen}
                  aria-haspopup="dialog"
                  className="flex min-h-[44px] w-fit items-center gap-2 rounded-full border px-4 py-1 font-serif text-base leading-none transition hover:shadow-soft sm:text-lg"
                  style={monthBadgeStyle}
                >
                  {monthBadgeLabel}
                  {isHolidaysLoading && (
                    <span className="inline-block h-2.5 w-2.5 animate-spin rounded-full border-2 border-white/60 border-t-transparent" aria-label="Loading holidays" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={goToNextMonth}
                  disabled={flipState !== 'idle'}
                  aria-label="Next month"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/40 disabled:opacity-40"
                  style={{ backdropFilter: 'blur(8px)' }}
                >
                  →
                </button>
              </div>

              {/* Mobile bottom-sheet backdrop */}
              <div
                className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
                  isMonthPickerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
                aria-hidden="true"
                onClick={onToggleMonthPicker}
              />

              <div
                ref={monthPickerRef}
                role="dialog"
                aria-label="Select month and year"
                className={`
                  z-50 overflow-hidden bg-surface p-5 shadow-2xl transition-all duration-300 ease-out
                  fixed bottom-0 left-0 right-0 rounded-t-3xl border-t border-muted-300 pb-[calc(1.25rem+env(safe-area-inset-bottom))]
                  ${isMonthPickerOpen ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'}
                  lg:absolute lg:bottom-auto lg:top-full lg:left-0 lg:mt-3 lg:w-72 lg:rounded-xl lg:border lg:p-3 lg:pb-3
                  ${isMonthPickerOpen ? 'lg:translate-y-0 lg:opacity-100' : 'lg:-translate-y-2 lg:opacity-0 lg:pointer-events-none'}
                `}
              >
                <div className="mb-4 lg:mb-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onMonthPickerPreviousYear}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-muted-300 bg-surface text-lg font-semibold text-muted transition hover:border-primary hover:text-primary-700 lg:min-h-[28px] lg:min-w-[28px] lg:text-xs"
                    aria-label="Previous year"
                  >
                    ←
                  </button>
                  <span className="text-base font-semibold text-primary-700 lg:text-sm">{pickerYear}</span>
                  <button
                    type="button"
                    onClick={onMonthPickerNextYear}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-muted-300 bg-surface text-lg font-semibold text-muted transition hover:border-primary hover:text-primary-700 lg:min-h-[28px] lg:min-w-[28px] lg:text-xs"
                    aria-label="Next year"
                  >
                    →
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 lg:gap-1">
                  {monthPickerOptions.map((month) => (
                    <button
                      key={month.label}
                      type="button"
                      onClick={() => onMonthPickerSelectMonth(month.index)}
                      className={`flex min-h-[44px] items-center justify-center rounded-card px-2 py-2 text-sm font-semibold transition lg:min-h-[auto] lg:py-1.5 lg:text-xs ${
                        month.isCurrent
                          ? 'bg-primary text-surface shadow-soft'
                          : 'bg-muted-100 text-primary-700 hover:bg-primary/10'
                      }`}
                    >
                      {month.label.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h1 className="font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
                {CALENDAR_LABELS.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] sm:text-base">
                {CALENDAR_LABELS.description}
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] p-4 sm:p-5">
          <article className="min-w-0 space-y-4 rounded-panel border border-muted-300 bg-surface p-4 shadow-soft sm:p-5">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-muted">
                  {CALENDAR_LABELS.currentDatePrefix} <span className="font-semibold text-primary-700">{currentDateLabel}</span>
                </p>
                {selectedHoliday && (
                  <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary-700 animate-fade-in border border-primary/10 transition-all duration-300">
                    <svg className="h-3 w-3 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v18M5 19l14-7-14-7" />
                    </svg>
                    <span>{selectedHoliday.name}</span>
                  </div>
                )}
              </div>
              <div className="flex w-full flex-col items-start gap-3 sm:w-auto sm:flex-row sm:items-center">
                <p
                  className={`flex min-h-[32px] items-center rounded-full border px-3 text-[11px] italic sm:min-h-auto sm:px-2.5 sm:py-0.5 sm:text-xs ${
                    selectedRangeLabel === selectionHint ? 'border-muted-300 bg-surface text-muted' : 'border-primary/20 bg-primary/10 text-primary-700'
                  }`}
                >
                  {selectedRangeLabel === selectionHint ? selectedRangeLabel : `${CALENDAR_LABELS.selectedRangePrefix} ${selectedRangeLabel}`}
                </p>
                <button
                  type="button"
                  onClick={onClearSelection}
                  disabled={!hasActiveRange}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-muted-300 bg-surface px-4 font-semibold text-muted transition hover:border-primary hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[32px] sm:w-auto sm:text-xs"
                >
                  {clearSelectionLabel}
                </button>
              </div>
            </div>

            <CalendarGrid
              dayCellViewModels={dayCellViewModels}
              weekdayLabels={weekdayLabels}
              gridProps={gridProps}
              onDaySelect={onDaySelect}
            />
          </article>

          <NoteEditor
            noteKey={noteKey}
            selectedNoteLabel={selectedNoteLabel}
            selectionHint={selectionHint}
            currentYear={currentYear}
            currentMonth={currentMonth}
          />
        </div>
      </div>
    </section>
  )
}
