import { useEffect, useMemo, useState } from 'react'

import type { DateKey } from '../types/calendar.types'

interface NagerHoliday {
  date: string
  localName: string
  name: string
  countryCode: string
}

// Fetches Indian public holidays for a given year from Nager.Date API.
export function useHolidays(year: number) {
  const [holidays, setHolidays] = useState<Record<DateKey, { name: string; type: 'major' | 'minor' }>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const loadHolidays = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/IN`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }

        // 204 means no holidays for this year — valid response, no body to parse
        if (response.status === 204) {
          setHolidays({})
          return
        }

        const data: NagerHoliday[] = await response.json()
        
        const holidayMap: Record<DateKey, { name: string; type: 'major' | 'minor' }> = {}
        for (const h of data) {
          holidayMap[h.date as DateKey] = { name: h.name, type: 'major' }
        }
        
        setHolidays(holidayMap)
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return
        console.error('Holiday API Error:', err)
        setError('Could not load holidays')
      } finally {
        setIsLoading(false)
      }
    }

    loadHolidays()

    return () => {
      controller.abort()
    }
  }, [year])

  return useMemo(() => ({ holidays, isLoading, error }), [holidays, isLoading, error])
}
