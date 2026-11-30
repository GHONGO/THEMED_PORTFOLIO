import React, { Suspense } from 'react'
import { useTheme } from './theme/useTheme'
import { themes } from './themes'

function LoadingFallback({ theme }) {
  return (
    <div className={`app-loading app-loading--${theme}`} role="status" aria-live="polite">
      <span className="app-loading__spinner" aria-hidden="true" />
      <span>{theme === 'gta' ? 'Loading Nairobi City...' : 'Loading portfolio...'}</span>
    </div>
  )
}

export default function App() {
  const { theme } = useTheme()
  const { Layout, NotFound } = themes[theme]
  const { pathname } = window.location
  const Page = pathname === '/' || pathname === '/index.html' ? Layout : NotFound

  return (
    <Suspense fallback={<LoadingFallback theme={theme} />}>
      <Page />
    </Suspense>
  )
}
