import React, { useEffect, useState } from 'react'
import Rain from './Rain'
import useGtaFonts from './useGtaFonts'
import { LOADING_VARIANTS } from './loadingVariants'
import './loading.css'

// Loading screen. Skippable (button, Enter or Esc).
// `variant` picks the wording and look from loadingVariants.js: 'general' (default) or 'lost' (the 404 page).
export default function Loading({ onDone, short = false, variant = 'general' }) {
    const v = LOADING_VARIANTS[variant] ?? LOADING_VARIANTS.general
    const [pct, setPct] = useState(0)
    const [tip] = useState(() => v.tips[new Date().getSeconds() % v.tips.length])
    useGtaFonts()

    useEffect(() => {
        const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const t0 = performance.now(), dur = quick ? 300 : short ? 3000 : 4200
        let id
        const step = (t) => {
            const p = Math.min(1, (t - t0) / dur)
            setPct(Math.round(p * 100))
            if (p < 1) id = requestAnimationFrame(step); else onDone()
        }
        id = requestAnimationFrame(step)
        const onKey = (e) => { if (e.key === 'Enter' || e.key === 'Escape') onDone() }
        window.addEventListener('keydown', onKey)
        return () => { cancelAnimationFrame(id); window.removeEventListener('keydown', onKey) }
    }, [onDone, short])

    const stage = v.stages ? v.stages[Math.min(v.stages.length - 1, Math.floor((pct / 100) * v.stages.length))] : null

    return (
        <div className={`g-loading ${v.className}`.trim()} role="dialog" aria-modal="true" aria-label={v.kicker ? `${v.kicker}: ${v.title}` : 'Loading'}>
            <Rain mode={v.weather} absolute />
            <p className="g-logo">Griffin Hongo</p>
            {v.kicker && <p className="g-load-kicker">{v.kicker}</p>}
            <p className="g-load-title">{v.title}</p>
            <div className="g-load-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
            <p className="g-load-pct">{stage ? `${stage}... ${pct}%` : `${pct}%`}</p>
            <p className="g-load-tip">{tip}</p>
            <button type="button" className="g-btn g-btn--ghost cut-a" onClick={onDone} autoFocus>Skip</button>
        </div>
    )
}
