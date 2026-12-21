import * as THREE from 'three/webgpu'

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4)
{
    const words = String(text || '').split(/\s+/)
    let line = ''
    let currentY = y
    let lineCount = 0

    for(let i = 0; i < words.length; i++)
    {
        const testLine = line ? `${line} ${words[i]}` : words[i]
        const metrics = ctx.measureText(testLine)
        if(metrics.width > maxWidth && line)
        {
            ctx.fillText(line, x, currentY)
            line = words[i]
            currentY += lineHeight
            lineCount++
            if(lineCount >= maxLines - 1)
            {
                const remaining = words.slice(i).join(' ')
                ctx.fillText(remaining.length > 52 ? `${remaining.slice(0, 49)}...` : remaining, x, currentY)
                return
            }
        }
        else
        {
            line = testLine
        }
    }
    if(line)
        ctx.fillText(line, x, currentY)
}

/**
 * Generates crisp 960x540 CanvasTextures for project & hardware showcase screens.
 * Driven directly by src/data/portfolio.ts via portfolio.generated.json.
 */
export function createProjectCardTexture(project, mini = false)
{
    const width = mini ? 320 : 960
    const height = mini ? 180 : 540
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')

    const s = mini ? 1 / 3 : 1

    // Obsidian base + subtle architectural coordinate grid
    ctx.fillStyle = '#12151E'
    ctx.fillRect(0, 0, width, height)

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)'
    ctx.lineWidth = Math.max(1, 1 * s)
    const grid = 60 * s
    for(let gx = grid; gx < width; gx += grid)
    {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, height)
        ctx.stroke()
    }
    for(let gy = grid; gy < height; gy += grid)
    {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(width, gy)
        ctx.stroke()
    }

    // Crimson top rail + #00DD72 corner indicator
    ctx.fillStyle = '#D92638'
    ctx.fillRect(0, 0, width, Math.max(4, 10 * s))
    ctx.fillStyle = '#00DD72'
    ctx.fillRect(width - 140 * s, 0, 140 * s, Math.max(4, 10 * s))

    if(mini)
    {
        ctx.fillStyle = '#00DD72'
        ctx.font = '600 14px monospace'
        ctx.fillText(project.category || 'PROJECT', 18, 42)
        ctx.fillStyle = '#F8F9FA'
        ctx.font = '700 22px sans-serif'
        wrapText(ctx, project.title, 18, 82, width - 36, 28, 3)
        ctx.fillStyle = '#94A3B8'
        ctx.font = '500 13px monospace'
        ctx.fillText(project.year || '', 18, height - 22)
    }
    else
    {
        // Meta row
        ctx.fillStyle = '#00DD72'
        ctx.font = '600 20px monospace'
        ctx.fillText(`${project.category || 'SYSTEM'}  //  ${project.year || ''}`, 64, 78)

        // Title
        ctx.fillStyle = '#F8F9FA'
        ctx.font = '700 50px sans-serif'
        wrapText(ctx, project.title, 64, 152, width - 128, 58, 2)

        // Hairline divider
        ctx.fillStyle = '#2A3142'
        ctx.fillRect(64, 248, width - 128, 2)

        // Summary
        ctx.fillStyle = '#CBD5E1'
        ctx.font = '400 26px sans-serif'
        wrapText(ctx, project.summary || project.details || '', 64, 304, width - 128, 38, 3)

        // Tech stack row
        const stack = Array.isArray(project.stack) ? project.stack.slice(0, 5) : []
        let tx = 64
        const ty = 468
        ctx.font = '600 18px monospace'
        for(const tech of stack)
        {
            const label = String(tech)
            const tw = ctx.measureText(label).width + 26
            if(tx + tw > width - 64)
                break
            ctx.fillStyle = '#1B2130'
            ctx.fillRect(tx, ty - 24, tw, 36)
            ctx.strokeStyle = '#334155'
            ctx.lineWidth = 1.5
            ctx.strokeRect(tx, ty - 24, tw, 36)
            ctx.fillStyle = '#E2E8F0'
            ctx.fillText(label, tx + 13, ty)
            tx += tw + 12
        }

        // Action cue
        ctx.fillStyle = '#D92638'
        ctx.font = '600 18px monospace'
        ctx.textAlign = 'right'
        ctx.fillText('PRESS E / CLICK FOR DOSSIER', width - 64, 78)
        ctx.textAlign = 'left'
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.flipY = false
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.generateMipmaps = false
    return texture
}

export function createRecognitionPlaqueTexture(item)
{
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 420
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#12151E'
    ctx.fillRect(0, 0, 768, 420)
    ctx.fillStyle = '#D92638'
    ctx.fillRect(0, 0, 768, 14)
    ctx.fillStyle = '#00DD72'
    ctx.fillRect(0, 408, 768, 12)

    ctx.fillStyle = '#00DD72'
    ctx.font = '600 22px monospace'
    ctx.fillText(`RECOGNITION  //  ${item.year || ''}`, 48, 76)

    ctx.fillStyle = '#F8F9FA'
    ctx.font = '700 40px sans-serif'
    wrapText(ctx, item.title || '', 48, 146, 672, 48, 2)

    ctx.fillStyle = '#94A3B8'
    ctx.font = '600 24px sans-serif'
    ctx.fillText(item.organization || '', 48, 252)

    ctx.fillStyle = '#CBD5E1'
    ctx.font = '400 22px sans-serif'
    wrapText(ctx, item.note || '', 48, 308, 672, 32, 3)

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
}
