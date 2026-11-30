import React, { useEffect, useRef, useState } from 'react'
import { useGame } from './game'

// Canvas weather. Follows the saved weather setting (clear / rain / storm), or pass `mode`
// to force one (the loading screen always rains). Draws nothing when the visitor prefers reduced motion.
const MODES = {
    rain: { density: 1, slant: 0.18, speed: 1, bolt: false },
    storm: { density: 1.8, slant: 0.34, speed: 1.3, bolt: true },
}

function makeLightning(w, h) {
    const points = [{ x: w * (0.2 + Math.random() * 0.6), y: 0 }]
    while (points[points.length - 1].y < h * (0.34 + Math.random() * 0.18)) {
        const previous = points[points.length - 1]
        points.push({
            x: Math.max(8, Math.min(w - 8, previous.x + (Math.random() - 0.5) * 70)),
            y: previous.y + 24 + Math.random() * 32,
        })
    }

    const paths = [points]
    for (let i = 2; i < points.length - 1; i += 2) {
        if (Math.random() > 0.55) continue
        const start = points[i]
        paths.push([
            start,
            { x: start.x + (Math.random() - 0.5) * 90, y: start.y + 22 + Math.random() * 20 },
            { x: start.x + (Math.random() - 0.5) * 130, y: start.y + 48 + Math.random() * 34 },
        ])
    }
    return paths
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
        if (!ctx) return
        let w = 0, h = 0, drops = [], raf = 0, last = performance.now(), strike = null
        let nextStrike = last + 900 + Math.random() * 1700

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
        const drawClouds = (now) => {
            const cloudHeight = h * 0.42
            const sky = ctx.createLinearGradient(0, 0, 0, cloudHeight)
            sky.addColorStop(0, 'rgba(24, 35, 51, 0.24)')
            sky.addColorStop(0.55, 'rgba(32, 44, 60, 0.16)')
            sky.addColorStop(1, 'rgba(32, 44, 60, 0)')
            ctx.fillStyle = sky
            ctx.fillRect(0, 0, w, cloudHeight)

            for (let i = 0; i < 4; i++) {
                const radius = Math.max(120, w * 0.22)
                const span = w + radius * 2
                const offset = (i * w * 0.34 + now * (i % 2 ? 0.006 : -0.004)) % span
                const x = ((offset + span) % span) - radius
                const y = cloudHeight * (0.16 + (i % 3) * 0.22)
                const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius)
                cloud.addColorStop(0, 'rgba(102, 119, 140, 0.12)')
                cloud.addColorStop(0.55, 'rgba(67, 82, 103, 0.08)')
                cloud.addColorStop(1, 'rgba(48, 62, 80, 0)')
                ctx.fillStyle = cloud
                ctx.fillRect(x - radius, y - radius * 0.55, radius * 2, radius * 1.1)
            }
        }
        const drawStrike = (now) => {
            if (!strike) return
            const elapsed = now - strike.at
            let intensity = 0
            if (elapsed < 65) intensity = 0.2
            else if (elapsed >= 110 && elapsed < 185) intensity = 0.14
            else if (elapsed >= 230 && elapsed < 285) intensity = 0.08
            if (elapsed > 360) { strike = null; return }
            if (!intensity) return

            ctx.fillStyle = `rgba(218, 233, 255, ${intensity * 0.45})`
            ctx.fillRect(0, 0, w, h)
            ctx.save()
            ctx.globalAlpha = intensity * 4
            ctx.strokeStyle = '#dcecff'
            ctx.lineWidth = 1.7
            ctx.lineJoin = 'round'
            ctx.shadowColor = '#b9dcff'
            ctx.shadowBlur = 14
            for (const path of strike.paths) {
                ctx.beginPath()
                ctx.moveTo(path[0].x, path[0].y)
                for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y)
                ctx.stroke()
            }
            ctx.restore()
        }
        const frame = (now) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            ctx.clearRect(0, 0, w, h)
            ctx.fillStyle = 'rgba(6, 22, 38, 0.08)' // cool, damp tint
            ctx.fillRect(0, 0, w, h)
            if (cfg.bolt) {
                drawClouds(now)
                if (now >= nextStrike) {
                    strike = { at: now, paths: makeLightning(w, h) }
                    nextStrike = now + 9000 + Math.random() * 9000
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
            if (cfg.bolt) drawStrike(now)
        }

        resize()
        window.addEventListener('resize', resize)
        raf = requestAnimationFrame(frame)
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
    }, [kind, reduced])

    if (!MODES[kind] || reduced) return null
    return <canvas ref={canvas} className={`g-rain${absolute ? ' g-rain--abs' : ''}`} aria-hidden="true" />
}
