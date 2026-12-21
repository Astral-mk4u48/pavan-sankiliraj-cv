import portfolio from './portfolio.generated.json'

const HARDWARE_SLUGS = new Set([
    'astral-node-telemetry',
    'astral-node',
    'morphing-lattice-tumbleweed-rover',
    'esp32-microcontroller-frameworks',
    'reboot-servers',
])

const selected = portfolio.PROJECTS.filter((project) => HARDWARE_SLUGS.has(project.slug))
const sourceList = selected.length > 0 ? selected : portfolio.PROJECTS

export default sourceList.map((project) => ({
    slug: project.slug,
    title: project.title,
    year: project.year,
    category: project.category,
    summary: project.summary,
    details: project.details,
    stack: project.stack,
    url: project.liveUrl || project.repoUrl || 'https://pavan-sankiliraj.cv',
    image: project.slug,
    imageMini: `${project.slug}-mini`,
}))
