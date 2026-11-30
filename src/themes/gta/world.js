// Shared constants + helpers for the 404 map (kept out of the component file for fast refresh).
export const WORLD = { w: 1200, h: 500 }
export const SAFEHOUSE = { x: 560, y: 262 }

export const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// The "location" of the missing page: a stable point on land derived from its path.
export function pinFor(path) {
    let h = 2166136261
    for (const c of path) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) }
    const r = rng(h >>> 0)
    return { x: Math.round(300 + r() * 620), y: Math.round(130 + r() * 250) }
}

// Districts double as project categories on the projects map.
// (names match the labels drawn in cityArt.jsx)
export const DISTRICTS = {
    web: { name: 'Downtown Dev', x: 575, y: 285, r: 78 },
    client: { name: 'Port Hongo', x: 985, y: 330, r: 70 },
    mobile: { name: 'Codewood Hills', x: 310, y: 140, r: 62 },
    ux: { name: 'Git Harbor', x: 420, y: 400, r: 58 },
    misc: { name: 'Localhost Park', x: 1075, y: 205, r: 58 },
}

// A stable pin position for each project: first one at the district centre, the rest spiral outwards.
export function projectPins(projects) {
    const counts = {}
    return projects.map((project) => {
        const key = project.category in DISTRICTS ? project.category : 'misc'
        const d = DISTRICTS[key]
        const i = (counts[key] = (counts[key] ?? -1) + 1)
        const angle = i * 2.4 + 0.6
        const radius = i === 0 ? 0 : d.r * 0.34 + Math.sqrt(i) * d.r * 0.26
        return { project, district: key, x: Math.round(d.x + Math.cos(angle) * radius), y: Math.round(d.y + Math.sin(angle) * radius * 0.8) }
    })
}
