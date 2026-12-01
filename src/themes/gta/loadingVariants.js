// Wording and look of each loading screen. Add an entry here, then pass its key as <Loading variant="..." />.
//   className - extra CSS class (see loading.css) for a different look
//   kicker    - small tag above the title (optional)
//   title     - main line
//   stages    - status lines that follow the progress bar (null = just show the percentage)
//   tips      - one is picked at random
//   weather   - 'rain' | 'storm' behind the screen
export const LOADING_VARIANTS = {
    general: {
        className: '',
        kicker: null,
        title: 'Loading Nairobi City...',
        stages: null,
        tips: [
            'Tip: Hire the developer. Skip the heist.',
            'Tip: Press 1-5 to jump between screens.',
            'Tip: Press Esc for the pause menu.',
            'Tip: Every mission here is a real project.',
        ],
        weather: 'rain',
    },
    // the 404 page
    lost: {
        className: 'g-loading--lost',
        kicker: 'Error 404',
        title: 'Tracing your location...',
        stages: ['Contacting dispatch', 'Searching the database', 'Location not found', 'Rerouting to safehouse'],
        tips: [
            'Tip: The chopper follows your cursor. Keep moving.',
            'Tip: Evade it for 10 seconds to escape.',
            'Tip: Zoom the map with the wheel, or + and -.',
            'Tip: "Did you mean...?" can fix a mistyped link.',
        ],
        weather: 'storm',
    },
}
