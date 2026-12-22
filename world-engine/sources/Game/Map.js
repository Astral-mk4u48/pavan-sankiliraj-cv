import { clamp } from 'three/src/math/MathUtils.js'
import { Game } from './Game.js'

const MAP_GRADES = {
    roseDusk: {
        baseSrc: './ui/map/map-base-night.webp',
        filter: 'brightness(0.84) contrast(1.14) saturate(0.88)',
        washCenter: 'rgba(232, 121, 155, 0.16)',
        washEdge: 'rgba(26, 20, 44, 0.48)',
        maskColor: '#192237',
        maskLandColor: '#253746',
        grid: 'rgba(232, 121, 155, 0.08)',
        accent: '#E8799B',
        timeline: '#38BDF8',
        lab: '#22D3EE',
        proving: '#F59E0B',
        label: '#F8F4F2',
        sub: '#E6B8C4',
    },
    goldenDay: {
        baseSrc: './ui/map/map-base-day.webp',
        filter: 'brightness(0.95) contrast(1.06) saturate(0.92)',
        washCenter: 'rgba(229, 169, 109, 0.12)',
        washEdge: 'rgba(18, 36, 56, 0.34)',
        maskColor: '#3D7E8A',
        maskLandColor: '#4B8E5B',
        grid: 'rgba(255, 240, 212, 0.11)',
        accent: '#E5A96D',
        timeline: '#0284C7',
        lab: '#0D9488',
        proving: '#D97706',
        label: '#FFFFFF',
        sub: '#F5E7D3',
    },
    midnightLab: {
        baseSrc: './ui/map/map-base-night.webp',
        filter: 'brightness(0.76) contrast(1.2) saturate(0.82) hue-rotate(14deg)',
        washCenter: 'rgba(96, 165, 250, 0.14)',
        washEdge: 'rgba(8, 12, 26, 0.56)',
        maskColor: '#101C33',
        maskLandColor: '#1B2D3F',
        grid: 'rgba(96, 165, 250, 0.10)',
        accent: '#60A5FA',
        timeline: '#22D3EE',
        lab: '#34D399',
        proving: '#FBBF24',
        label: '#E6F0FF',
        sub: '#93B4E8',
    },
}

// Inactive monuments on the base orthographic render to blend softly out.
// Note: altar is now the active Robotics Overlook landmark on the East Island.
const INACTIVE_MASKS = [
    { x: 52.46, z: -11.96, radius: 42, kind: 'land' },  // BehindTheScene grid
    { x: 70.55, z: 9.94,   radius: 44, kind: 'land' },  // Achievements monument
]

export class Map
{
    constructor()
    {
        this.game = Game.getInstance()

        this.initiated = false
        this.modal = this.game.modals.items.get('map')
        this.element = this.modal.element.querySelector('.js-map-container')

        this.setTrigger()
        this.setInputs()

        this.modal.events.on('open', () =>
        {
            if(!this.initiated)
                this.init()

            this.syncVisitedState()
            this.texture.update()
        })
    }

    init()
    {
        this.initiated = true

        this.setLocations()
        this.setPlayer()
        this.setTexture()

        this.game.ticker.events.on('tick', () =>
        {
            this.update()
        }, 14)
    }

    setLocations()
    {
        this.locations = {}
        this.locations.elements = []
        this.locations.items = [
            { name: 'SPAWN', respawnName: 'landing', subtitle: 'Pavan Sankiliraj' },
            { name: 'PROJECTS', respawnName: 'projects', subtitle: '10 Featured Builds' },
            { name: 'TIMELINE', respawnName: 'career', subtitle: '2024–2027 Journey' },
            { name: 'ASTRAL-NODE LAB', respawnName: 'lab', subtitle: 'Homelab & Terminal [T]' },
            { name: 'CONTACT PLAZA', respawnName: 'social', subtitle: '6 Interactive Uplinks' },
            { name: 'PROVING GROUNDS', respawnName: 'bowling', subtitle: 'Ramp, Speed Trap & TNT' },
            { name: 'ASTRAL CIRCUIT', respawnName: 'circuit', subtitle: 'Time-Trial Lap Timer' },
            { name: 'ROBOTICS OVERLOOK', respawnName: 'overlook', subtitle: 'Hardware Spec Scan' },
        ]

        for(const item of this.locations.items)
        {
            const respawn = this.game.respawns.getByName(item.respawnName)
            if(!respawn)
                continue
            const mapPosition = this.worldToMap(respawn.position)

            const html = /* html */`
                <div class="pin"></div>
                <div class="name-container">
                    <div class="name">${item.name}</div>
                </div>
            `

            const element = document.createElement('div')
            element.classList.add('location')
            element.dataset.zone = item.respawnName
            element.title = `${item.name} — ${item.subtitle} (Click to teleport)`
            element.innerHTML = html
            element.style.left = `${mapPosition.x * 100}%`
            element.style.top = `${mapPosition.y * 100}%`
            element.style.zIndex = Math.round(mapPosition.y * 1000)

            this.element.append(element)
            this.locations.elements.push({ zone: item.respawnName, element })

            element.addEventListener('click', () =>
            {
                this.game.world?.areas?.circuit?.cancelLap?.()
                this.game.achievements?.setProgress('cartographer', 1)
                if(window.parent !== window)
                    window.parent.postMessage({ type: 'folio-zone-enter', zone: item.respawnName }, window.location.origin)

                this.game.player.respawn(item.respawnName, () =>
                {
                    this.game.view.focusPoint.isTracking = true
                })
                this.game.modals.close()
            })
        }
    }

    syncVisitedState()
    {
        if(!this.locations?.elements)
            return

        const areaProgress = this.game.achievements?.items?.get('areas')?.progress
        const visitedSet = areaProgress instanceof Set ? areaProgress : null

        for(const entry of this.locations.elements)
        {
            const isVisited = entry.zone === 'landing' || Boolean(visitedSet && visitedSet.has(entry.zone))
            entry.element.classList.toggle('is-visited', isVisited)
        }
    }

    setPlayer()
    {
        this.player = {}
        this.player.element = this.element.querySelector('.js-player')
        this.player.roundedPosition = { x: NaN, y: NaN }
        this.player.element.style.zIndex = '2000'
    }

    setTexture()
    {
        this.texture = {}
        this.texture.element = this.element.querySelector('.js-texture')
        this.texture.previousKey = null
        // Use Object.create(null) because class name `Map` shadows globalThis.Map.
        this.texture.cache = Object.create(null)
        this.texture.baseImages = Object.create(null)
        this.texture.loadingSrcs = Object.create(null)

        this.texture.element.addEventListener('load', () =>
        {
            this.texture.element.classList.add('is-visible')
        })

        const drawMap = (key, baseImage) =>
        {
            const p = MAP_GRADES[key] || MAP_GRADES.roseDusk
            const size = 1024
            const canvas = document.createElement('canvas')
            canvas.width = size
            canvas.height = size
            const ctx = canvas.getContext('2d')

            const toPx = (wx, wz) =>
            {
                const m = this.worldToMap({ x: wx, z: wz })
                return [ m.x * size, m.y * size ]
            }

            // 1) Composite the exact 1:1 base orthographic terrain render
            ctx.fillStyle = p.maskColor
            ctx.fillRect(0, 0, size, size)

            if(baseImage && baseImage.complete && baseImage.naturalWidth > 0)
            {
                ctx.save()
                ctx.filter = p.filter
                ctx.drawImage(baseImage, 0, 0, size, size)
                ctx.restore()
            }

            // 2) Softly blend out inactive legacy monuments (Altar / BehindTheScene / Achievements)
            for(const mask of INACTIVE_MASKS)
            {
                const [mx, my] = toPx(mask.x, mask.z)
                const baseCol = mask.kind === 'land' ? p.maskLandColor : p.maskColor
                const grad = ctx.createRadialGradient(mx, my, mask.radius * 0.2, mx, my, mask.radius)
                grad.addColorStop(0, baseCol)
                grad.addColorStop(0.65, `${baseCol}CC`)
                grad.addColorStop(1, `${baseCol}00`)
                ctx.fillStyle = grad
                ctx.beginPath()
                ctx.arc(mx, my, mask.radius, 0, Math.PI * 2)
                ctx.fill()
            }

            // 3) Atmosphere color grade wash & soft edge vignette
            const wash = ctx.createRadialGradient(size * 0.56, size * 0.54, 120, size * 0.5, size * 0.5, size * 0.72)
            wash.addColorStop(0, p.washCenter)
            wash.addColorStop(0.7, 'rgba(0, 0, 0, 0)')
            wash.addColorStop(1, p.washEdge)
            ctx.fillStyle = wash
            ctx.fillRect(0, 0, size, size)

            // 4) Subtle architectural coordinate grid
            ctx.strokeStyle = p.grid
            ctx.lineWidth = 1
            for(let g = 64; g < size; g += 64)
            {
                ctx.beginPath()
                ctx.moveTo(g, 0)
                ctx.lineTo(g, size)
                ctx.stroke()
                ctx.beginPath()
                ctx.moveTo(0, g)
                ctx.lineTo(size, g)
                ctx.stroke()
            }

            // 5) Crisp beacon rings around each of the 9 active zone coordinates
            const zoneColors = {
                landing: p.accent,
                projects: p.accent,
                career: p.timeline,
                lab: p.lab,
                social: p.accent,
                bowling: p.proving,
                circuit: '#E8799B',
                overlook: '#22D3EE',
            }
            for(const item of this.locations.items)
            {
                const r = this.game.respawns.getByName(item.respawnName)
                if(!r)
                    continue
                const [zx, zy] = toPx(r.position.x, r.position.z)
                const col = zoneColors[item.respawnName] || p.accent

                const halo = ctx.createRadialGradient(zx, zy, 4, zx, zy, 34)
                halo.addColorStop(0, `${col}55`)
                halo.addColorStop(1, `${col}00`)
                ctx.fillStyle = halo
                ctx.beginPath()
                ctx.arc(zx, zy, 34, 0, Math.PI * 2)
                ctx.fill()

                ctx.strokeStyle = col
                ctx.lineWidth = 2.5
                ctx.beginPath()
                ctx.arc(zx, zy, 18, 0, Math.PI * 2)
                ctx.stroke()
            }

            // 5b) Subtle glowing diamond markers for uncollected Data Shards
            const uncollectedShards = this.game.world?.dataShards?.getUncollected?.() || []
            for(const shard of uncollectedShards)
            {
                const [sx, sy] = toPx(shard.x, shard.z)
                ctx.save()
                ctx.translate(sx, sy)
                ctx.rotate(Math.PI * 0.25)
                ctx.fillStyle = 'rgba(34, 211, 238, 0.72)'
                ctx.strokeStyle = '#121622'
                ctx.lineWidth = 2
                ctx.fillRect(-5, -5, 10, 10)
                ctx.strokeRect(-5, -5, 10, 10)
                ctx.restore()
            }

            const shardCount = this.game.world?.dataShards?.getCollectedCount?.() ?? 0
            const shardTotal = this.game.world?.dataShards?.getTotalCount?.() ?? 8

            // 6) Header stamp
            ctx.fillStyle = 'rgba(12, 15, 24, 0.78)'
            ctx.fillRect(28, 28, 610, 88)
            ctx.fillStyle = p.accent
            ctx.fillRect(28, 28, 6, 88)
            ctx.fillStyle = p.label
            ctx.font = '800 26px monospace'
            ctx.fillText('PAVAN SANKILIRAJ // STUDIO MAP', 52, 66)
            ctx.fillStyle = p.sub
            ctx.font = '600 15px monospace'
            ctx.fillText(`8 ACTIVE ZONES  ·  SHARDS ${shardCount}/${shardTotal}  ·  CLICK ANY PIN`, 52, 95)

            // 7) Compass rose bottom-left
            ctx.fillStyle = 'rgba(12, 15, 24, 0.65)'
            ctx.beginPath()
            ctx.arc(82, size - 82, 42, 0, Math.PI * 2)
            ctx.fill()
            ctx.strokeStyle = p.label
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(82, size - 82, 32, 0, Math.PI * 2)
            ctx.stroke()
            ctx.fillStyle = p.accent
            ctx.beginPath()
            ctx.moveTo(82, size - 109)
            ctx.lineTo(73, size - 82)
            ctx.lineTo(91, size - 82)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = p.label
            ctx.font = '700 16px monospace'
            ctx.textAlign = 'center'
            ctx.fillText('N', 82, size - 120)
            ctx.textAlign = 'left'

            return canvas.toDataURL('image/png')
        }

        const renderWithImage = (key, img) =>
        {
            const url = drawMap(key, img)
            this.texture.cache[key] = url
            if((this.game.dayCycles?.currentAtmosphere || 'roseDusk') === key)
            {
                this.texture.previousKey = key
                this.texture.element.src = url
                this.texture.element.classList.add('is-visible')
            }
        }

        this.texture.invalidate = () =>
        {
            this.texture.cache = Object.create(null)
            this.texture.previousKey = null
            if(this.modal.isOpen)
                this.texture.update()
        }

        this.texture.update = () =>
        {
            const key = this.game.dayCycles?.currentAtmosphere || 'roseDusk'
            const grade = MAP_GRADES[key] || MAP_GRADES.roseDusk
            const src = grade.baseSrc

            if(key === this.texture.previousKey && this.texture.cache[key])
                return

            const cached = this.texture.cache[key]
            if(cached)
            {
                this.texture.previousKey = key
                this.texture.element.src = cached
                this.texture.element.classList.add('is-visible')
                return
            }

            const existingImg = this.texture.baseImages[src]
            if(existingImg && existingImg.complete && existingImg.naturalWidth > 0)
            {
                renderWithImage(key, existingImg)
                return
            }

            if(!this.texture.loadingSrcs[src])
            {
                this.texture.loadingSrcs[src] = true
                const img = new Image()
                img.onload = () =>
                {
                    this.texture.baseImages[src] = img
                    this.texture.loadingSrcs[src] = false
                    // Refresh only if the active atmosphere uses this base image
                    const activeKey = this.game.dayCycles?.currentAtmosphere || 'roseDusk'
                    const activeGrade = MAP_GRADES[activeKey] || MAP_GRADES.roseDusk
                    if(activeGrade.baseSrc === src)
                        renderWithImage(activeKey, img)
                }
                img.onerror = () =>
                {
                    this.texture.loadingSrcs[src] = false
                    renderWithImage(key, null)
                }
                img.src = src
            }
        }
    }

    setTrigger()
    {
        const element = this.game.domElement.querySelector('.js-map-trigger')

        element.addEventListener('click', () =>
        {
            this.game.modals.open('map')
        })
        element.addEventListener('keydown', (event) =>
        {
            event.preventDefault()
        })
    }

    setInputs()
    {
        this.game.inputs.addActions([
            { name: 'map', categories: [ 'modal', 'menu', 'wandering' ], keys: [ 'Keyboard.n', 'Keyboard.KeyN' ] },
        ])
        this.game.inputs.events.on('map', (action) =>
        {
            if(action.active)
            {
                if(!this.modal.isOpen)
                    this.game.modals.open('map')
                else
                    this.game.modals.close()
            }
        })
    }

    worldToMap(coordinates)
    {
        let x = coordinates.x
        let y = typeof coordinates.z !== 'undefined' ? coordinates.z : coordinates.y

        x /= this.game.terrain.size
        y /= this.game.terrain.size

        x += 0.5
        y += 0.5

        x = clamp(x, 0, 1)
        y = clamp(y, 0, 1)

        return { x, y }
    }

    update()
    {
        if(!this.modal.isOpen)
            return

        const playerRoundedX = Math.round(this.game.player.position.x * 2) / 2
        const playerRoundedY = Math.round(this.game.player.position.z * 2) / 2

        if(playerRoundedX !== this.player.roundedPosition.x || playerRoundedY !== this.player.roundedPosition.y)
        {
            this.player.roundedPosition.x = playerRoundedX
            this.player.roundedPosition.y = playerRoundedY

            const playerCoordinates = this.worldToMap(this.player.roundedPosition)
            const x = Math.round(playerCoordinates.x * 1000) / 10
            const y = Math.round(playerCoordinates.y * 1000) / 10

            this.player.element.style.left = `${x}%`
            this.player.element.style.top = `${y}%`
            this.player.element.style.transform = `rotate(${-this.game.physicalVehicle.yRotation}rad)`
        }
    }
}
