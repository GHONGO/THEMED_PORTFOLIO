import React, { useMemo, useState } from 'react'
import projects from '../../data/projects'
import MissionCard from './MissionCard'
import ProjectMap from './ProjectMap'

const labels = { web: 'Web apps', mobile: 'Mobile', ux: 'UI/UX', client: 'Client work', misc: 'Misc' }

export default function Projects() {
    const [cat, setCat] = useState('all')
    const [view, setView] = useState('map')
    // only offer filters that have at least one project
    const filters = ['all', ...Object.keys(labels).filter((k) => projects.some((p) => p.category === k))]
    const shown = useMemo(() => (cat === 'all' ? projects : projects.filter((p) => p.category === cat)), [cat])

    return (
        <>
            <div className="g-page-head">
                <h1 className="g-h g-h--xl">Projects dossier</h1>
                <div className="g-filters" role="group" aria-label="Filter projects">
                    {filters.map((k) => (
                        <button key={k} type="button" className="g-chip cut-a" aria-pressed={cat === k} onClick={() => setCat(k)}>
                            {k === 'all' ? 'All' : labels[k]}
                        </button>
                    ))}
                </div>
                <div className="g-filters" role="group" aria-label="Layout">
                    <button type="button" className="g-chip cut-a" aria-pressed={view === 'map'} onClick={() => setView('map')}>City map</button>
                    <button type="button" className="g-chip cut-a" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>Dossier</button>
                </div>
            </div>

            {view === 'map' ? (
                <ProjectMap projects={shown} cat={cat} />
            ) : (
                <ul className="g-grid g-grid--proj">
                    {shown.map((p) => <li key={p.id}><MissionCard project={p} /></li>)}
                </ul>
            )}
        </>
    )
}
