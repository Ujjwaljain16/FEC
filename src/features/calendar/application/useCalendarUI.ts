import { useCallback,useEffect, useRef, useState } from 'react'

export function useCalendarUI() {
  const monthPickerRef = useRef<HTMLDivElement>(null)
  const monthPickerButtonRef = useRef<HTMLButtonElement>(null)
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false)

  const onToggleMonthPicker = useCallback(() => {
    setIsMonthPickerOpen((open) => !open)
  }, [])

  useEffect(() => {
    if (!isMonthPickerOpen) {
      return undefined
    }

    const originalStyle = window.getComputedStyle(document.body).overflow
    document.body.style.overflow = 'hidden'

    const handleDocumentPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (monthPickerRef.current?.contains(target) || monthPickerButtonRef.current?.contains(target)) return
      setIsMonthPickerOpen(false)
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsMonthPickerOpen(false)
      monthPickerButtonRef.current?.focus()
    }

    document.addEventListener('mousedown', handleDocumentPointerDown)
    document.addEventListener('touchstart', handleDocumentPointerDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = originalStyle
      document.removeEventListener('mousedown', handleDocumentPointerDown)
      document.removeEventListener('touchstart', handleDocumentPointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isMonthPickerOpen])

  return {
    monthPickerRef,
    monthPickerButtonRef,
    isMonthPickerOpen,
    setIsMonthPickerOpen,
    onToggleMonthPicker,
  }
}
