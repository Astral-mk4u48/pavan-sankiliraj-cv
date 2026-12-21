import portfolio from './portfolio.generated.json'

function splitTitleSmall(title)
{
    const words = title.split(/\s+/)
    if(words.length <= 2)
        return words
    const mid = Math.ceil(words.length / 2)
    return [ words.slice(0, mid).join(' '), words.slice(mid).join(' ') ]
}

export default portfolio.PROJECTS.map((project) => ({
    slug: project.slug,
    title: project.title,
    titleSmall: splitTitleSmall(project.title),
    year: project.year,
    category: project.category,
    summary: project.summary,
    details: project.details,
    stack: project.stack,
    url: project.liveUrl || project.repoUrl || 'https://pavan-sankiliraj.cv',
    liveUrl: project.liveUrl || null,
    repoUrl: project.repoUrl || null,
    attributes: {
        role: [ project.category ],
        with: project.stack.slice(0, 3),
    },
    distinctions: [],
    images: [ project.slug ],
}))
