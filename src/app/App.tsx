import type { ReactElement } from 'react'

import { CalendarFeature } from '@/features/calendar'

export default function App(): ReactElement {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <CalendarFeature />
    </main>
  )
}
