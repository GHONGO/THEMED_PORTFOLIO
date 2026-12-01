import { useEffect } from 'react'

// Fonts load via a <link> (not a CSS @import) so a blocked/failed font request can never
// take the whole theme down with it - the CSS falls back to system condensed fonts.
// index.html already adds this link early when GTA is the saved theme; this covers every other path.
const FONTS = 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;500;600;700&display=swap'

export default function useGtaFonts() {
    useEffect(() => {
        if (document.querySelector('link[data-gta-fonts]')) return
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = FONTS
        link.dataset.gtaFonts = ''
        document.head.appendChild(link)
    }, [])
}
