import React, { useEffect, useMemo, useRef } from 'react'
import './map.css'
import CityArt from './cityArt'
import Briefing from './Briefing'
import useCamera from './useCamera'
import { DISTRICTS, WORLD, projectPins } from './world'
import { unlock } from './game'

// The projects as a city map: districts are categories, pins are missions.
// Same engine as the 404 map (useCamera + cityArt), just without the helicopter.
const TONE = { Easy: '#5be37a', Medium: '#f5b24a', Hard: '#ff5a4f' }

export default function ProjectMap({ projects, cat }) {
    const figRef = useRef(null), svgRef = useRef(null), dialogs = useRef({})
    const pins = useMemo(() => projectPins(projects), [projects])
    const { cam, zoomCenter, reset, focus } = useCamera(figRef, svgRef, WORLD.w, WORLD.h)

    // choosing a category flies the camera to that district
    useEffect(() => {
        const d = DISTRICTS[cat]
        if (cat === 'all' || !d) reset(); else focus(d.x, d.y, 2.4)
    }, [cat, reset, focus])

    const open = (project, fromMap) => {
        dialogs.current[project.id]?.showModal()
        unlock('briefed')
        if (fromMap) unlock('cartographer')
    }
    const counts = pins.reduce((acc, p) => ({ ...acc, [p.district]: (acc[p.district] ?? 0) + 1 }), {})

    return (
        <>
            <div
                ref={figRef}
                className="g-scan g-scan--projects cut-a"
                data-zoomed={cam.k > 1.001 || undefined}
                data-deep={cam.k >= 1.8 || undefined}
                tabIndex={0}
                role="application"
                aria-label="Project map. Click a pin to open its briefing. Use plus and minus to zoom, arrow keys to pan."
            >
                <svg ref={svgRef} className="g-scan-svg" viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.k})`}>
                        <CityArt pin={null} path="" heat={false} />
                        {Object.entries(counts).map(([id, n]) => {
                            const d = DISTRICTS[id]
                            return (
                                <g key={id}>
                                    <circle cx={d.x} cy={d.y} r={d.r} className="g-district" data-on={cat === id || undefined} />
                                    <text x={d.x} y={d.y + d.r + 15} textAnchor="middle" fontSize="11" className="g-lbl g-lbl--c">{n} {n === 1 ? 'mission' : 'missions'}</text>
                                </g>
                            )
                        })}
                        {pins.map(({ project: p, x, y }) => (
                            <g
                                key={p.id} className="g-pin" data-nodrag
                                style={{ '--c': p.soon ? '#8a948d' : TONE[p.difficulty] ?? TONE.Medium }}
                                transform={`translate(${x} ${y}) scale(${1 / cam.k})`}
                                onClick={() => open(p, true)}
                            >
                                <circle r="26" className="g-pin-hit" />
                                <circle r="14" className="g-pin-halo" />
                                <circle r="8" className="g-pin-dot" />
                                <circle r="3" className="g-pin-core" />
                                <text x="18" y="6" className="g-pin-label">{p.title}</text>
                            </g>
                        ))}
                    </g>
                </svg>
                <div className="g-scan-fx" aria-hidden="true" />

                <div className="g-scan-top" aria-hidden="true">
                    <p className="g-wanted"><span>Mission map</span><b>{pins.length} targets</b></p>
                    <p className="g-legend">
                        <i style={{ '--c': TONE.Easy }}>Easy</i><i style={{ '--c': TONE.Medium }}>Medium</i><i style={{ '--c': TONE.Hard }}>Hard</i>
                    </p>
                </div>

                <div className="g-scan-ctl">
                    <button type="button" aria-label="Zoom in" disabled={cam.k >= 5.99} onClick={() => zoomCenter(1.6)}>+</button>
                    <button type="button" aria-label="Zoom out" disabled={cam.k <= 1.001} onClick={() => zoomCenter(1 / 1.6)}>&minus;</button>
                    <button type="button" className="g-scan-reset" onClick={reset}>Reset map</button>
                </div>
                <p className="g-scan-hint" aria-hidden="true">Click a pin to open its briefing</p>
            </div>

            {/* the same missions as plain buttons: keyboard + screen reader friendly */}
            <ul className="g-filters g-pinlist" aria-label="Missions on the map">
                {pins.map(({ project: p }) => (
                    <li key={p.id}>
                        <button type="button" className="g-chip cut-a" style={{ '--c': p.soon ? '#8a948d' : TONE[p.difficulty] ?? TONE.Medium }} onClick={() => open(p, false)}>
                            <i className="g-dot" aria-hidden="true" />{p.title}
                        </button>
                    </li>
                ))}
            </ul>

            {pins.map(({ project: p }) => <Briefing key={p.id} project={p} ref={(el) => { dialogs.current[p.id] = el }} />)}
        </>
    )
}
