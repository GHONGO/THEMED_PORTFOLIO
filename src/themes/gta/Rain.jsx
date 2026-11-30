import React, { useEffect, useRef, useState } from 'react'
import { useGame } from './game'

// Canvas weather. Follows the saved weather setting (clear / rain / storm), or pass `mode`
// to force one (the loading screen always rains). Draws nothing when the visitor prefers reduced motion.
const MODES = {
    rain: { density: 1, slant: 0.18, speed: 1, bolt: false },
    storm: { density: 1.8, slant: 0.34, speed: 1.3, bolt: true },
}

export default function Rain({ mode, absolute = false }) {
    const { weather } = useGame()
    const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const kind = mode ?? weather
    const canvas = useRef(null)

    useEffect(() => {
        const cfg = MODES[kind], cv = canvas.current
        if (!cfg || !cv || reduced) return
        const ctx = cv.getContext('2d')
        let w = 0, h = 0, drops = [], raf = 0, last = performance.now(), flash = 0
        let nextBolt = last + 5000 + Math.random() * 9000

        const make = (anywhere) => ({
            x: Math.random() * (w + 120) - 60,
            y: anywhere ? Math.random() * h : -30,
            len: 10 + Math.random() * 18,
            v: (650 + Math.random() * 500) * cfg.speed,
            a: 0.18 + Math.random() * 0.32,
        })
        const resize = () => {
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            w = cv.clientWidth
            h = cv.clientHeight
            cv.width = w * dpr
            cv.height = h * dpr
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            const count = Math.round(Math.max(50, Math.min(260, (w * h) / 9000)) * cfg.density)
            drops = Array.from({ length: count }, () => make(true))
        }
        const frame = (now) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            ctx.clearRect(0, 0, w, h)
            ctx.fillStyle = 'rgba(6, 22, 38, 0.08)' // cool, damp tint
            ctx.fillRect(0, 0, w, h)
            if (cfg.bolt) {
                if (now > nextBolt) { flash = 1; nextBolt = now + 6000 + Math.random() * 12000 }
                if (flash > 0) {
                    ctx.fillStyle = `rgba(215, 232, 255, ${flash * 0.22})`
                    ctx.fillRect(0, 0, w, h)
                    flash = Math.max(0, flash - dt * 2.2)
                }
            }
            ctx.lineWidth = 1.2
            ctx.lineCap = 'round'
            for (const d of drops) {
                ctx.strokeStyle = `rgba(185, 220, 255, ${d.a})`
                ctx.beginPath()
                ctx.moveTo(d.x, d.y)
                ctx.lineTo(d.x - d.len * cfg.slant, d.y + d.len)
                ctx.stroke()
                d.y += d.v * dt
                d.x -= d.v * cfg.slant * dt
                if (d.y > h) Object.assign(d, make(false))
            }
        }

        resize()
        window.addEventListener('resize', resize)
        raf = requestAnimationFrame(frame)
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
    }, [kind, reduced])

    if (!MODES[kind] || reduced) return null
    return <canvas ref={canvas} className={`g-rain${absolute ? ' g-rain--abs' : ''}`} aria-hidden="true" />
}
