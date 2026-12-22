import * as THREE from 'three/webgpu'
import { color, float, Fn, mix, positionGeometry, step, texture, uniform, uv, vec3, vec4 } from 'three/tsl'
import gsap from 'gsap'
import { clamp } from 'three/src/math/MathUtils.js'
import { Area } from './Area.js'

const MILESTONES = [
    {
        year: '2024–2025',
        title: 'Foundations & Service',
        subtitle: 'Python, Web Dev, NJHS & 250+ Community Service Hours',
        accent: '#E03E4E',
        glow: [ 0.88, 0.24, 0.31 ],
    },
    {
        year: '2025–2026',
        title: 'Full-Stack & Embedded',
        subtitle: 'Rune Health (myrunehealth.vercel.app) & ESP32-S3 Prototyping',
        accent: '#38BDF8',
        glow: [ 0.22, 0.74, 0.97 ],
    },
    {
        year: 'Apr 2026',
        title: 'DRSEF 3rd Place',
        subtitle: 'Dallas Regional Science & Engineering Fair (Physics & Astronomy)',
        accent: '#F59E0B',
        glow: [ 0.96, 0.62, 0.04 ],
    },
    {
        year: 'Late 2026',
        title: 'astral-node & ReBoot',
        subtitle: 'Self-Hosted Ubuntu Server, Local AI & Live Telemetry',
        accent: '#22D3EE',
        glow: [ 0.13, 0.83, 0.93 ],
    },
    {
        year: '2026–2027',
        title: 'Robotics & TSA',
        subtitle: 'Morphing Lattice Tumbleweed Rover & StarkCore Hardware Model',
        accent: '#FB7185',
        glow: [ 0.98, 0.44, 0.52 ],
    },
]

function wrapLines(ctx, text, maxWidth)
{
    const words = text.split(' ')
    const lines = []
    let line = ''
    for(const word of words)
    {
        const next = line ? `${line} ${word}` : word
        if(ctx.measureText(next).width > maxWidth && line)
        {
            lines.push(line)
            line = word
        }
        else
        {
            line = next
        }
    }
    if(line)
        lines.push(line)
    return lines
}

function createMilestoneTexture(milestone, index)
{
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 384
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#121622'
    ctx.fillRect(0, 0, 1024, 384)

    // Subtle circuit border and grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 2
    for(let x = 64; x < 1024; x += 64)
    {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, 384)
        ctx.stroke()
    }

    // Accent bar on top and left
    ctx.fillStyle = milestone.accent
    ctx.fillRect(0, 0, 1024, 18)
    ctx.fillRect(0, 0, 18, 384)

    ctx.fillStyle = milestone.accent
    ctx.font = '800 32px monospace'
    ctx.fillText(`0${index + 1}  //  ${milestone.year}`, 54, 86)

    ctx.fillStyle = '#F8FAFC'
    ctx.font = '800 56px sans-serif'
    ctx.fillText(milestone.title, 54, 168)

    ctx.fillStyle = '#CBD5E1'
    ctx.font = '500 30px sans-serif'
    const lines = wrapLines(ctx, milestone.subtitle, 920)
    lines.slice(0, 2).forEach((ln, idx) =>
    {
        ctx.fillText(ln, 54, 240 + idx * 44)
    })

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.flipY = false
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    return tex
}

export class CareerArea extends Area
{
    constructor(references)
    {
        super(references)

        this.visitedMilestones = new Set()

        if(this.game.debug.active)
        {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: 'Timeline',
                expanded: false,
            })
        }

        this.setSounds()
        this.setLines()
        this.setCircuitStrip()
        this.setYears()
        this.setAchievement()
    }

    setSounds()
    {
        this.sounds = {}
        this.sounds.stoneOut = this.game.audio.register({
            path: 'sounds/stoneSlides/stoneSlideOut.mp3',
            autoplay: false,
            loop: false,
            volume: 0.3,
            antiSpam: 0.1,
            positions: new THREE.Vector3(),
            distanceFade: 14,
            onPlay: (item, line) =>
            {
                item.positions[0].copy(line.origin)
                item.rate = 1.15 + line.index * 0.08
            }
        })
        this.sounds.stoneIn = this.game.audio.register({
            path: 'sounds/stoneSlides/stoneSlideIn.mp3',
            autoplay: false,
            loop: false,
            volume: 0.2,
            rate: 0.85,
            antiSpam: 0.1,
            positions: new THREE.Vector3(),
            distanceFade: 14,
            onPlay: (item, line) =>
            {
                item.positions[0].copy(line.origin)
            }
        })
    }

    setLines()
    {
        this.lines = {}
        this.lines.items = []
        this.lines.activeElevation = 2.5
        this.lines.padding = 0.6

        const lineGroups = [ ...(this.references.items.get('line') || []) ]
        // Sort south -> north along the drivable strip
        lineGroups.sort((a, b) => b.position.z - a.position.z)

        const removeUnusedGroup = (group) =>
        {
            const hideable = this.objects?.hideable
            group.traverse((node) =>
            {
                node.visible = false
                if(hideable)
                {
                    const idx = hideable.indexOf(node)
                    if(idx !== -1) hideable.splice(idx, 1)
                }
            })
            group.visible = false
            group.removeFromParent()

            if(this.objects?.items)
            {
                for(const obj of this.objects.items)
                {
                    if(obj.visual?.object3D === group)
                    {
                        const body = obj.physical?.body
                        if(body && typeof body.setEnabled === 'function')
                            body.setEnabled(false)
                    }
                }
            }
        }

        // Filter out the redundant overlapping parallel line (refLine.005) so 5 crisp milestones remain.
        const selectedGroups = []
        for(const group of lineGroups)
        {
            if(group.name.endsWith('005') && lineGroups.length > MILESTONES.length)
            {
                removeUnusedGroup(group)
                continue
            }
            if(selectedGroups.length < MILESTONES.length)
                selectedGroups.push(group)
            else
                removeUnusedGroup(group)
        }

        selectedGroups.forEach((group, idx) =>
        {
            const milestone = MILESTONES[idx]
            const line = {}
            line.group = group
            line.index = idx
            line.milestone = milestone
            line.size = Math.max(2.4, parseFloat(group.userData.size) || 3)
            line.hasEnd = group.userData.hasEnd
            line.texture = createMilestoneTexture(milestone, idx)

            line.stone = group.children.find(child => child.name.startsWith('stone'))
            if(!line.stone)
                return
            line.stone.position.y = 0

            line.origin = group.position.clone()
            line.isIn = false
            line.isUp = false
            line.lit = false
            line.elevationTarget = 0
            line.offsetTarget = 0
            line.labelReveal = uniform(0)
            line.glowIntensity = uniform(0.28)

            // Replace text mesh shader with crisp dark-slate board + glowing accent reveal
            line.textMesh = line.stone.children.find(child => child.name.startsWith('careerText'))
            if(line.textMesh)
            {
                const material = new THREE.MeshBasicNodeMaterial({ transparent: true })
                const baseColor = vec3(...milestone.glow)

                material.outputNode = Fn(() =>
                {
                    const baseUv = uv().toVar()
                    step(baseUv.x, line.labelReveal).lessThan(0.5).discard()
                    const texColor = texture(line.texture, baseUv).rgb
                    const tinted = mix(texColor, texColor.add(baseColor.mul(0.2)), float(0.6))
                    return vec4(tinted, float(1))
                })()

                line.textMesh.castShadow = false
                line.textMesh.receiveShadow = false
                line.textMesh.material = material
            }

            // Glowing floor node pad directly on the pavement beside this milestone
            const padGroup = new THREE.Group()
            padGroup.position.set(line.origin.x, 0.08, line.origin.z)
            const glowMat = new THREE.MeshBasicNodeMaterial({
                colorNode: vec3(...milestone.glow).mul(line.glowIntensity)
            })
            const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.28, 28), glowMat)
            outerRing.rotation.x = -Math.PI * 0.5
            padGroup.add(outerRing)
            const centerDot = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), glowMat)
            centerDot.rotation.x = -Math.PI * 0.5
            centerDot.position.y = 0.005
            padGroup.add(centerDot)
            this.game.scene.add(padGroup)
            this.objects.hideable.push(padGroup)

            line.nodeGlow = line.glowIntensity

            this.lines.items.push(line)
        })
    }

    setCircuitStrip()
    {
        if(this.lines.items.length < 2)
            return

        // Dark slate pavement guide strip + sequential glowing circuit segments linking each milestone
        this.segments = []
        const first = this.lines.items[0].origin
        const last = this.lines.items[this.lines.items.length - 1].origin
        const midX = (first.x + last.x) * 0.5
        const midZ = (first.z + last.z) * 0.5
        const spanZ = Math.abs(first.z - last.z) + 4.0

        const stripMat = new THREE.MeshBasicNodeMaterial({
            colorNode: color('#1A1F2E')
        })
        const pavement = new THREE.Mesh(new THREE.PlaneGeometry(5.8, spanZ), stripMat)
        pavement.rotation.x = -Math.PI * 0.5
        pavement.position.set(midX, 0.04, midZ)
        this.game.scene.add(pavement)
        this.objects.hideable.push(pavement)

        for(let i = 0; i < this.lines.items.length - 1; i++)
        {
            const a = this.lines.items[i].origin
            const b = this.lines.items[i + 1].origin
            const milestone = this.lines.items[i + 1].milestone
            const intensity = uniform(0.22)
            const dx = b.x - a.x
            const dz = b.z - a.z
            const len = Math.hypot(dx, dz)

            const segMat = new THREE.MeshBasicNodeMaterial({
                colorNode: vec3(...milestone.glow).mul(intensity)
            })
            const seg = new THREE.Mesh(new THREE.PlaneGeometry(0.26, len), segMat)
            seg.rotation.x = -Math.PI * 0.5
            seg.rotation.z = Math.atan2(dx, dz)
            seg.position.set((a.x + b.x) * 0.5, 0.07, (a.z + b.z) * 0.5)
            this.game.scene.add(seg)
            this.objects.hideable.push(seg)

            this.segments.push({ intensity, milestoneIndex: i + 1 })
        }
    }

    setYears()
    {
        const yearRef = this.references.items.get('year')?.[0]
        if(!yearRef)
            return

        this.year = {}
        this.year.group = yearRef
        this.year.originZ = yearRef.position.z
        this.year.size = 12
        this.year.offsetTarget = 0
        this.year.start = 2024
        this.year.current = this.year.start

        const a = 255
        const digitData = new Uint8Array([
            a, a, a, a, a, a, 0, // 0
            0, a, a, 0, 0, 0, 0, // 1
            a, a, 0, a, a, 0, a, // 2
            a, a, a, a, 0, 0, a, // 3
            0, a, a, 0, 0, a, a, // 4
            a, 0, a, a, 0, a, a, // 5
            a, 0, a, a, a, a, a, // 6
            a, a, a, 0, 0, 0, 0, // 7
            a, a, a, a, a, a, a, // 8
            a, a, a, a, 0, a, a, // 9
        ])

        this.year.digitsTexture = new THREE.DataTexture(
            digitData, 7, 10, THREE.RedFormat, THREE.UnsignedByteType,
            THREE.UVMapping, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping,
            THREE.NearestFilter, THREE.NearestFilter
        )
        this.year.digitsTexture.generateMipmaps = false
        this.year.digitsTexture.needsUpdate = true

        this.year.digits = []
        const digitMeshes = this.year.group.children.filter(child => child.name.startsWith('digit'))
        for(const mesh of digitMeshes)
        {
            const digit = { mesh, indexUniform: uniform(0) }
            const material = new THREE.MeshBasicNodeMaterial()
            material.outputNode = vec4(0.95, 0.49, 0.61, 1.0).mul(1.65)
            material.positionNode = Fn(() =>
            {
                const barUv = uv(1).toVar()
                barUv.y.assign(digit.indexUniform.div(10).add(float(0.5).div(10)))
                const barActive = texture(this.year.digitsTexture, barUv).r
                const newPosition = positionGeometry.toVar()
                newPosition.y.subAssign(barActive.oneMinus())
                return newPosition
            })()
            digit.mesh.material = material
            this.year.digits.push(digit)
        }

        this.year.updateDigits = (year = 2024) =>
        {
            const yearString = `${year}`
            this.year.digits.forEach((digit, i) =>
            {
                digit.indexUniform.value = parseInt(yearString[i] || '0', 10)
            })
        }

        this.year.updateDigits(this.year.current)
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'career')
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-zone-enter', zone: 'career' }, window.location.origin)
        })
    }

    update()
    {
        const playerPos = this.game.player.position

        for(const line of this.lines.items)
        {
            const delta = line.origin.z - playerPos.z
            const dist = Math.hypot(playerPos.x - line.origin.x, playerPos.z - line.origin.z)
            const inProximity = dist < 5.5 || (delta > -this.lines.padding && delta < line.size + this.lines.padding * 2 && Math.abs(playerPos.x - line.origin.x) < 7)

            if(inProximity)
            {
                if(!line.isIn)
                {
                    line.isIn = true
                    gsap.to(line.labelReveal, { value: 1, duration: 0.75, delay: 0.1, overwrite: true, ease: 'power2.out' })
                }

                if(!line.lit)
                {
                    line.lit = true
                    gsap.to(line.nodeGlow, { value: 1.85, duration: 0.5, overwrite: true })
                    if(!this.visitedMilestones.has(line.index))
                    {
                        this.visitedMilestones.add(line.index)
                        this.game.achievements.setProgress('timeline', line.index)
                        if(window.parent !== window)
                        {
                            window.parent.postMessage({
                                type: 'folio-toast',
                                id: `timeline-${line.index}`,
                                title: `Timeline · ${line.milestone.year}`,
                                message: line.milestone.title,
                            }, window.location.origin)
                        }
                    }
                }
            }
            else if(line.isIn && !line.lit)
            {
                line.isIn = false
                gsap.to(line.labelReveal, { value: 0, duration: 0.6, overwrite: true, ease: 'power2.in' })
            }

            if(line.isIn || line.lit)
            {
                if(!line.isUp)
                {
                    line.isUp = true
                    this.sounds.stoneOut.play(line)
                }
            }

            line.elevationTarget = line.isIn ? this.lines.activeElevation : (line.lit ? 1.15 : 0)
            line.stone.position.y += (line.elevationTarget - line.stone.position.y) * this.game.ticker.deltaScaled * 4

            if(line.isIn && line.stone.position.y > 0.6)
                line.offsetTarget = -clamp(delta, 0, line.size * 0.4)
            else
                line.offsetTarget = 0

            line.stone.position.z += (line.offsetTarget - line.stone.position.z) * this.game.ticker.deltaScaled * 8
        }

        if(this.segments)
        {
            for(const seg of this.segments)
            {
                if(this.visitedMilestones.has(seg.milestoneIndex))
                    seg.intensity.value += (1.7 - seg.intensity.value) * Math.min(1, this.game.ticker.deltaScaled * 6)
            }
        }

        if(this.year)
        {
            const delta = this.year.originZ - playerPos.z
            this.year.offsetTarget = clamp(delta, 0, this.year.size)
            const finalPositionZ = this.year.originZ - this.year.offsetTarget
            this.year.group.position.z += (finalPositionZ - this.year.group.position.z) * this.game.ticker.deltaScaled * 8

            const ratio = this.year.offsetTarget / Math.max(1, this.year.size)
            const yearCurrent = this.year.start + Math.min(3, Math.floor(ratio * 4))
            if(yearCurrent !== this.year.current)
            {
                this.year.current = yearCurrent
                this.year.updateDigits(this.year.current)
            }
        }
    }
}
