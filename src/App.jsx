import React, { Suspense, useCallback, useState } from 'react'
import { useTheme } from './theme/useTheme'
import { themes } from './themes'
import Loading from './themes/gta/Loading'
import useIntro from './themes/gta/useIntro'

function ReadyPage({ Page, onReady }) {
  React.useEffect(onReady, [onReady])
  return React.createElement(Page)
}

function GtaApp({ Page, isNotFound }) {
  const [intro, finishIntro] = useIntro()
  const [shortIntro] = useState(() => intro === 'switch' || (!intro && isNotFound))
  const [pageReady, setPageReady] = useState(false)
  const [loadingDone, setLoadingDone] = useState(false)
  const onReady = useCallback(() => setPageReady(true), [])
  const onDone = useCallback(() => {
    setLoadingDone(true)
    finishIntro()
  }, [finishIntro])
  const showLoading = (intro !== null || isNotFound) && !(pageReady && loadingDone)

  return (
    <>
      <Suspense fallback={null}>
        <ReadyPage Page={Page} onReady={onReady} />
      </Suspense>
      {showLoading && <Loading onDone={onDone} short={shortIntro} />}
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
