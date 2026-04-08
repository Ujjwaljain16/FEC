import type { DateKey } from '../types/calendar.types'

// Year-locked to 2026. Update annually or replace with a dynamic data source.
// These supplement official public holidays fetched from Nager.Date API.
export const SPECIAL_OBSERVANCES: Record<DateKey, { name: string; type: 'major' | 'minor' }> = {
  // April 2026
  '2026-04-01': { name: "April Fools' Day", type: 'minor' },
  '2026-04-03': { name: 'Good Friday', type: 'major' },
  '2026-04-05': { name: 'Easter Sunday', type: 'major' },
  '2026-04-14': { name: 'Ambedkar Jayanti', type: 'major' },
  '2026-04-22': { name: 'Earth Day', type: 'minor' },

  // Common Indian Cultural/Religious dates
  '2026-01-26': { name: 'Republic Day', type: 'major' },
  '2026-03-03': { name: 'Holi', type: 'major' },
  '2026-08-15': { name: 'Independence Day', type: 'major' },
  '2026-10-02': { name: 'Gandhi Jayanti', type: 'major' },
  '2026-11-08': { name: 'Diwali (Deepavali)', type: 'major' },
  
  // Other Global Observances
  '2026-05-10': { name: "Mother's Day", type: 'minor' },
  '2026-06-21': { name: "Father's Day", type: 'minor' },
  '2026-10-31': { name: 'Halloween', type: 'minor' },
  '2026-12-31': { name: "New Year's Eve", type: 'minor' },
}
