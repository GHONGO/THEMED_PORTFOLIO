import React, { useEffect, useRef, useState } from 'react'
import { FaCheck, FaLock } from 'react-icons/fa'
import ThemeSwitcher from '../../components/ThemeSwitcher'
import { sections } from '../../data/nav'
import projects from '../../data/projects'
import { certifications } from '../../data/certifications'
import { BASE_MONEY, SCREENS, WEATHER, achievements, cycleWeather, resetGame, setWeather, useGame, visit } from './game'

// Pause menu: opens with Esc (or the Menu button, for phones). Native <dialog>, so focus trapping,
// the backdrop and closing with Esc come for free.
const TABS = ['Stats', 'Achievements', 'Controls', 'Settings']
const CONTROLS = [
    ['Esc', 'Open or close this menu'],
    ['1 - 5', 'Jump between screens'],
    ['R', 'Cycle the weather'],
    ['Wheel / pinch', 'Zoom a map'],
    ['Drag', 'Pan a zoomed map'],
    ['+  -  0', 'Zoom in, out, reset (map focused)'],
    ['Arrow keys', 'Pan a zoomed map'],
    ['Click a pin', 'Open a mission briefing'],
    ['Move the cursor', 'Draw the helicopter on the 404 page'],
]
const typing = (t) => t?.closest?.('input, textarea, select, [contenteditable]')

export default function PauseMenu() {
    const dialog = useRef(null)
    const [tab, setTab] = useState(0)
    const [confirm, setConfirm] = useState(false)
    const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const game = useGame()
    const total = Object.keys(achievements).length
    const money = BASE_MONEY + game.earned

    useEffect(() => {
        const onKey = (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return
            const blocked = document.querySelector('dialog[open], .g-loading')
            if (e.key === 'Escape') {
                if (blocked) return // an open dialog closes itself on Esc
                e.preventDefault() // otherwise the same keypress would close the menu we just opened
                dialog.current?.showModal()
            }
            else if ((e.key === 'r' || e.key === 'R') && !e.shiftKey && !blocked && !typing(e.target)) cycleWeather()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    const onTabKey = (e) => {
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!step) return
        e.preventDefault()
        const next = (tab + step + TABS.length) % TABS.length
        setTab(next)
        document.getElementById(`g-tab-${next}`)?.focus()
    }

    const onReset = () => {
        if (!confirm) { setConfirm(true); return }
        resetGame()
        setConfirm(false)
        // the screen you are standing on counts as visited again
        const here = window.location.pathname === '/' ? window.location.hash.slice(1) || 'home' : null
        if (sections.some((s) => s.id === here)) visit(here)
    }

    const stats = [
        ['Money', `$${money.toLocaleString()}`],
        ['Achievements', `${game.done.length}/${total}`],
        ['Screens visited', `${game.seen.length}/${SCREENS}`],
        ['Missions done', `${projects.filter((p) => !p.soon).length}/${projects.length}`],
        ['Certifications', certifications.length],
    ]

    return (
        <>
            <button type="button" className="g-menu-btn" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
                Menu <kbd aria-hidden="true">Esc</kbd>
            </button>

            <dialog
                ref={dialog}
                className="g-pause cut-a"
                aria-labelledby="g-pause-title"
                onClose={() => setConfirm(false)}
                onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
            >
                <div className="g-pause-in">
                    <header className="g-pause-head">
                        <h2 id="g-pause-title" className="g-h g-h--xl">Pause</h2>
                        <button type="button" className="g-btn g-btn--hot cut-a" onClick={() => dialog.current?.close()}>Resume</button>
                    </header>

                    <div className="g-filters" role="tablist" aria-label="Pause menu sections" onKeyDown={onTabKey}>
                        {TABS.map((t, i) => (
                            <button
                                key={t} id={`g-tab-${i}`} type="button" role="tab" className="g-chip cut-a"
                                aria-selected={tab === i} aria-pressed={tab === i} aria-controls="g-tabpanel"
                                tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}
                            >{t}</button>
                        ))}
                    </div>

                    <div id="g-tabpanel" role="tabpanel" aria-labelledby={`g-tab-${tab}`} className="g-pause-body">
                        {tab === 0 && (
                            <>
                                <ul className="g-statgrid">
                                    {stats.map(([label, value]) => <li key={label} className="g-stat cut-a"><span>{label}</span><strong>{value}</strong></li>)}
                                </ul>
                                <h3 className="g-h g-h--tight">Screens</h3>
                                <ul className="g-ach">
                                    {sections.map((s) => {
                                        const done = game.seen.includes(s.id)
                                        return <li key={s.id} data-done={done}>{done ? <FaCheck aria-hidden="true" /> : <FaLock aria-hidden="true" />}<span>{s.label}</span><small>{done ? 'Visited' : 'Not yet'}</small></li>
                                    })}
                                </ul>
                            </>
                        )}

                        {tab === 1 && (
                            <>
                                <div className="g-attr" style={{ '--tone': 'var(--g-green)' }}>
                                    <div className="g-attr-top"><span>Completion</span><b>{game.done.length}/{total}</b></div>
                                    <div className="g-meter" role="img" aria-label={`${game.done.length} of ${total} achievements`}><i style={{ '--v': `${(game.done.length / total) * 100}%` }} /></div>
                                </div>
                                <ul className="g-ach">
                                    {Object.entries(achievements).map(([id, a]) => {
                                        const done = game.done.includes(id)
                                        return (
                                            <li key={id} data-done={done}>
                                                {done ? <FaCheck aria-hidden="true" /> : <FaLock aria-hidden="true" />}
                                                <span><b>{a.title}</b><br />{a.desc}</span>
                                                <small>{done ? 'Unlocked' : `+$${a.reward.toLocaleString()}`}</small>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </>
                        )}

                        {tab === 2 && (
                            <dl className="g-controls">
                                {CONTROLS.map(([key, what]) => <React.Fragment key={key}><dt><kbd>{key}</kbd></dt><dd>{what}</dd></React.Fragment>)}
                            </dl>
                        )}

                        {tab === 3 && (
                            <div className="g-settings">
                                <div className="g-setting"><span>Theme</span><ThemeSwitcher /></div>
                                <div className="g-setting">
                                    <span>Weather</span>
                                    <div className="g-filters" role="group" aria-label="Weather">
                                        {WEATHER.map((w) => (
                                            <button key={w} type="button" className="g-chip cut-a" aria-pressed={game.weather === w} onClick={() => setWeather(w)}>{w}</button>
                                        ))}
                                    </div>
                                </div>
                                {reduced && <p className="g-dim">Weather effects are off because your device asks for reduced motion.</p>}
                                <div className="g-setting">
                                    <span>Progress</span>
                                    <button type="button" className="g-btn g-btn--ghost cut-a" onClick={onReset}>{confirm ? 'Click again to confirm' : 'Reset progress'}</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </dialog>
        </>
    )
}
