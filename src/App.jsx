import React, { Suspense, useCallback, useEffect, useState } from 'react'
import { useTheme } from './theme/useTheme'
import { themes } from './themes'
import Loading from './themes/gta/Loading'
import useIntro from './themes/gta/useIntro'

function ReadyPage({ Page, onReady }) {
  useEffect(onReady, [onReady])
  return React.createElement(Page)
}

// The GTA pages are lazy-loaded, so this wrapper lives OUTSIDE them and owns the loading screen.
function GtaApp({ Page, isNotFound }) {
  const [intro, finishIntro] = useIntro()
  // decided once, when this mounts. (`intro` flips to null as soon as the animation ends, which must not
  // be allowed to dismiss the loader before the page has actually arrived.)
  const [wantIntro] = useState(() => intro !== null || isNotFound)
  const [shortIntro] = useState(() => intro === 'switch' || (!intro && isNotFound))
  const [pageReady, setPageReady] = useState(false)
  const [loadingDone, setLoadingDone] = useState(false)
  const [slow, setSlow] = useState(false)
  const onReady = useCallback(() => setPageReady(true), [])
  const onDone = useCallback(() => {
    setLoadingDone(true)
    finishIntro()
  }, [finishIntro])

  // A plain reload plays no intro. But if the page is slow to arrive, show the loader instead of a blank screen.
  useEffect(() => {
    if (wantIntro || pageReady) return
    const t = setTimeout(() => setSlow(true), 250)
    return () => clearTimeout(t)
  }, [wantIntro, pageReady])

  const showLoading = wantIntro ? !(pageReady && loadingDone) : !pageReady && slow

  return (
    <>
      <Suspense fallback={null}>
        <ReadyPage Page={Page} onReady={onReady} />
      </Suspense>
      {showLoading && <Loading onDone={onDone} short={shortIntro || !wantIntro} variant={isNotFound ? 'lost' : 'general'} />}
    </>
  )
}

export default function App() {
  const { theme } = useTheme()
  const { Layout, NotFound } = themes[theme]
  const { pathname } = window.location
  const isHome = pathname === '/' || pathname === '/index.html'
  const Page = isHome ? Layout : NotFound

  if (theme === 'gta') return <GtaApp Page={Page} isNotFound={!isHome} />

  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  )
}
