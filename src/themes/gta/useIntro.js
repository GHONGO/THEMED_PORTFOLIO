import { useCallback, useEffect, useState } from 'react'

// When to show the loading screen:
//   'first'  - the very first visit (long version)
//   'switch' - every time the visitor switches to this theme (short version)
//   null     - plain reloads and navigation while already in the theme
const LOADED = 'gta-loaded'
const SWITCHED = 'theme-switched'

export default function useIntro() {
    const [intro, setIntro] = useState(() => {
        try {
            if (!localStorage.getItem(LOADED)) return 'first'
            return sessionStorage.getItem(SWITCHED) === 'gta' ? 'switch' : null
        } catch { return null }
    })
    // consume the note after mounting (kept out of the initializer so it stays pure)
    useEffect(() => { try { sessionStorage.removeItem(SWITCHED) } catch { /* ignore */ } }, [])
    const finish = useCallback(() => {
        try { localStorage.setItem(LOADED, '1') } catch { /* ignore */ }
        setIntro(null)
    }, [])
    return [intro, finish]
}
