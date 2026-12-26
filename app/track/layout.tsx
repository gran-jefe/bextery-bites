import type { Metadata } from 'next'

// Transactional page: useful to customers, not to search results.
export const metadata: Metadata = {
  title: 'Track your order',
  robots: { index: false, follow: true },
}

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children
}
