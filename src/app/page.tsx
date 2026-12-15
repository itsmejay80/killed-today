import { KilledTodayApp } from '@/components/KilledTodayApp'
import { INITIAL_LAUNCHES, TICKER_HEADLINES } from '@/data/launches'

export default function HomePage() {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())

  return (
    <KilledTodayApp
      initialLaunches={INITIAL_LAUNCHES}
      initialTicker={TICKER_HEADLINES}
      editionDate={formattedDate}
    />
  )
}
