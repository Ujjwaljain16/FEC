import type { DayCellMood } from '../types/calendar.types'

const URGENT_KEYWORDS = ['urgent', 'deadline', 'priority', 'asap', 'important', 'launch', 'exam', 'critical']
const CHILL_KEYWORDS = ['chill', 'relax', 'spa', 'vacation', 'holiday', 'break', 'rest', 'buffer', 'slow']

// Keyword-based mood classifier. Drives ambient background tints on calendar cells.
export function analyzeSentiment(note: string): DayCellMood {
  if (typeof note !== 'string') {
    return 'DEFAULT'
  }
  const content = note.toLowerCase()
  
  if (URGENT_KEYWORDS.some(word => content.includes(word))) {
    return 'URGENT'
  }
  
  if (CHILL_KEYWORDS.some(word => content.includes(word))) {
    return 'CHILL'
  }
  
  return 'DEFAULT'
}
