import { clamp } from 'three/src/math/MathUtils.js'
import { Game } from './Game.js'

const MAP_PALETTES = {
    roseDusk: {
        waterOuter: '#1C1E38',
        waterMid: '#2B355B',
        waterShallow: '#4E6B8A',
        wave: 'rgba(232, 121, 155, 0.14)',
        landOuter: '#2B4248',
        landInner: '#365552',
        contour: 'rgba(255, 224, 232, 0.12)',
        foliageA: '#7A4260',
        foliageB: '#496E5A',
        path: '#6A6270',
        pathEdge: '#3D3745',
        grid: 'rgba(232, 121, 155, 0.08)',
        accent: '#E8799B',
        timeline: '#38BDF8',
        lab: '#22D3EE',
        tnt: '#F59E0B',
        label: '#F8F4F2',
        sub: '#E6B8C4',
    },
    goldenDay: {
        waterOuter: '#1A4068',
        waterMid: '#286E8E',
        waterShallow: '#4EAAB0',
        wave: 'rgba(255, 240, 212, 0.18)',
        landOuter: '#448C63',
        landInner: '#56A46E',
        contour: 'rgba(255, 255, 255, 0.16)',
        foliageA: '#3B7A4E',
        foliageB: '#C77A65',
        path: '#C7B8A5',
        pathEdge: '#8A7A68',
        grid: 'rgba(255, 255, 255, 0.14)',
        accent: '#E5A96D',
        timeline: '#0284C7',
        lab: '#0D9488',
        tnt: '#D97706',
        label: '#FFFFFF',
        sub: '#F5E7D3',
    },
    midnightLab: {
        waterOuter: '#0B1224',
        waterMid: '#152A4A',
        waterShallow: '#254C78',
        wave: 'rgba(96, 165, 250, 0.16)',
        landOuter: '#1A2D3C',
        landInner: '#213B47',
        contour: 'rgba(96, 165, 250, 0.14)',
        foliageA: '#2C4268',
        foliageB: '#224F5A',
        path: '#445066',
        pathEdge: '#273042',
        grid: 'rgba(96, 165, 250, 0.10)',
        accent: '#60A5FA',
        timeline: '#22D3EE',
        lab: '#34D399',
        tnt: '#FBBF24',
        label: '#E6F0FF',
        sub: '#93B4E8',
    },
}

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
        this.locations.items = [
            { name: 'Spawn', respawnName: 'landing', offset: { x: 0.04, y: 0.01 } },
            { name: 'Projects', respawnName: 'projects', offset: { x: 0.07, y: 0.0 } },
            { name: 'Timeline', respawnName: 'career', offset: { x: -0.02, y: -0.04 } },
            { name: 'astral-node Lab', respawnName: 'lab', offset: { x: -0.06, y: 0.04 } },
            { name: 'TNT Arena', respawnName: 'bowling', offset: { x: -0.02, y: 0.03 } },
            { name: 'Contact Plaza', respawnName: 'social', offset: { x: 0.0, y: -0.03 } },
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
            element.innerHTML = html
            element.style.left = `${(mapPosition.x + item.offset.x) * 100}%`
            element.style.top = `${(mapPosition.y + item.offset.y) * 100}%`
            element.style.zIndex = Math.round(mapPosition.y * 1000)

            this.element.append(element)

            element.addEventListener('click', () =>
            {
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

    setPlayer()
    {
        this.player = {}
        this.player.element = this.element.querySelector('.js-player')
        this.player.roundedPosition = { x: 0, y: 0 }
    }

    setTexture()
    {
        this.texture = {}
        this.texture.element = this.element.querySelector('.js-texture')
        this.texture.previousKey = null
        // Use Object.create(null) because class name `Map` shadows globalThis.Map!
        this.texture.cache = Object.create(null)

        this.texture.element.addEventListener('load', () =>
        {
            this.texture.element.classList.add('is-visible')
        })

        const drawMap = (key) =>
        {
            const p = MAP_PALETTES[key] || MAP_PALETTES.roseDusk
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

            // Layered oceanic backdrop
            const bg = ctx.createRadialGradient(size * 0.62, size * 0.58, 90, size * 0.52, size * 0.52, size * 0.78)
            bg.addColorStop(0, p.waterMid)
            bg.addColorStop(1, p.waterOuter)
            ctx.fillStyle = bg
            ctx.fillRect(0, 0, size, size)

            // Architectural coordinate grid + margin tick marks
            ctx.strokeStyle = p.grid
            ctx.lineWidth = 1.25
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

            // Subtle wave ripple arcs
            ctx.strokeStyle = p.wave
            ctx.lineWidth = 2
            const ripples = [ [140, 290, 56], [230, 740, 72], [860, 240, 62], [880, 760, 80], [180, 520, 44] ]
            for(const [rx, ry, rw] of ripples)
            {
                ctx.beginPath()
                ctx.moveTo(rx - rw, ry)
                ctx.quadraticCurveTo(rx - rw * 0.5, ry - 10, rx, ry)
                ctx.quadraticCurveTo(rx + rw * 0.5, ry + 10, rx + rw, ry)
                ctx.stroke()
            }

            // Shallow coastal shelf contour
            const drawIslandPath = (pad = 0) =>
            {
                ctx.beginPath()
                ctx.moveTo(...toPx(8 - pad, -34 - pad))
                ctx.quadraticCurveTo(...toPx(46 + pad, -38 - pad), ...toPx(62 + pad, -10))
                ctx.quadraticCurveTo(...toPx(72 + pad, 28), ...toPx(64 + pad, 62 + pad))
                ctx.quadraticCurveTo(...toPx(42, 79 + pad), ...toPx(10 - pad, 74 + pad))
                ctx.quadraticCurveTo(...toPx(-6 - pad, 50), ...toPx(0 - pad, 16))
                ctx.quadraticCurveTo(...toPx(-2 - pad, -16), ...toPx(8 - pad, -34 - pad))
                ctx.closePath()
            }

            drawIslandPath(11)
            ctx.fillStyle = p.waterShallow
            ctx.globalAlpha = 0.42
            ctx.fill()
            ctx.globalAlpha = 1

            // Outer landmass
            drawIslandPath(0)
            ctx.fillStyle = p.landOuter
            ctx.fill()
            ctx.strokeStyle = p.contour
            ctx.lineWidth = 3
            ctx.stroke()

            // Elevated inner plateau contour
            drawIslandPath(-5.5)
            ctx.fillStyle = p.landInner
            ctx.fill()
            ctx.strokeStyle = p.contour
            ctx.lineWidth = 2
            ctx.stroke()

            // Stylized foliage clusters around clearings
            const groves = [
                [48, 30, 18, p.foliageA], [53, 46, 22, p.foliageB], [12, 34, 24, p.foliageB],
                [8, 52, 20, p.foliageA], [46, 12, 20, p.foliageB], [10, 4, 22, p.foliageA],
                [44, -18, 22, p.foliageB], [10, -24, 18, p.foliageA], [42, 56, 24, p.foliageA],
            ]
            for(const [gx, gz, r, col] of groves)
            {
                const [px, py] = toPx(gx, gz)
                ctx.fillStyle = col
                ctx.globalAlpha = 0.72
                ctx.beginPath()
                ctx.arc(px, py, r, 0, Math.PI * 2)
                ctx.fill()
                ctx.beginPath()
                ctx.arc(px + r * 0.65, py - r * 0.35, r * 0.68, 0, Math.PI * 2)
                ctx.fill()
            }
            ctx.globalAlpha = 1

            // Arterial road network connecting every active zone
            const roads = [
                [ [39.53, 37.83], [35.78, 17.57] ],
                [ [35.78, 17.57], [26.28, 9.63] ],
                [ [26.28, 9.63], [17.88, 18.80] ],
                [ [26.28, 9.63], [25.67, -14.47] ],
                [ [39.53, 37.83], [21.30, 62.22] ],
            ]
            ctx.lineCap = 'round'
            ctx.strokeStyle = p.pathEdge
            ctx.lineWidth = 28
            for(const [a, b] of roads)
            {
                const [ax, ay] = toPx(a[0], a[1])
                const [bx, by] = toPx(b[0], b[1])
                ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke()
            }
            ctx.strokeStyle = p.path
            ctx.lineWidth = 18
            for(const [a, b] of roads)
            {
                const [ax, ay] = toPx(a[0], a[1])
                const [bx, by] = toPx(b[0], b[1])
                ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke()
            }

            // Glowing Floor Timeline circuit strip silhouette
            const [tAx, tAy] = toPx(27.0, 6.6)
            const [tBx, tBy] = toPx(27.0, -4.5)
            ctx.strokeStyle = p.timeline
            ctx.lineWidth = 8
            ctx.setLineDash([12, 8])
            ctx.beginPath(); ctx.moveTo(tAx, tAy); ctx.lineTo(tBx, tBy); ctx.stroke()
            ctx.setLineDash([])

            // Landmark architectural silhouettes
            // 1) Contact Plaza 6-pedestal arc
            const [cx, cy] = toPx(25.95, -18.09)
            ctx.strokeStyle = p.accent
            ctx.lineWidth = 4
            ctx.beginPath()
            ctx.arc(cx, cy, 40, Math.PI * 1.1, Math.PI * 1.9)
            ctx.stroke()

            // 2) astral-node Lab booth rectangle
            const [lx, ly] = toPx(22.2, 14.8)
            ctx.fillStyle = p.lab
            ctx.fillRect(lx - 14, ly - 10, 28, 20)

            // 3) Projects billboard slab
            const [px, py] = toPx(33.38, 9.75)
            ctx.fillStyle = p.accent
            ctx.fillRect(px - 22, py - 6, 44, 12)

            // 4) Landing letter blocks
            const [sx, sy] = toPx(45.2, 41.4)
            ctx.fillStyle = p.accent
            ctx.fillRect(sx - 24, sy - 9, 48, 7)
            ctx.fillStyle = p.label
            ctx.fillRect(sx - 28, sy + 2, 56, 6)

            // Zone clearing pads & colored beacon rings
            const zoneColors = {
                landing: p.accent,
                projects: p.accent,
                career: p.timeline,
                lab: p.lab,
                bowling: p.tnt,
                social: p.accent,
            }
            for(const item of this.locations.items)
            {
                const r = this.game.respawns.getByName(item.respawnName)
                if(!r)
                    continue
                const [zx, zy] = toPx(r.position.x, r.position.z)
                ctx.fillStyle = p.pathEdge
                ctx.beginPath(); ctx.arc(zx, zy, 24, 0, Math.PI * 2); ctx.fill()
                ctx.strokeStyle = zoneColors[item.respawnName] || p.accent
                ctx.lineWidth = 4
                ctx.beginPath(); ctx.arc(zx, zy, 18, 0, Math.PI * 2); ctx.stroke()
            }

            // Header stamp & legend bar
            ctx.fillStyle = 'rgba(12, 15, 24, 0.72)'
            ctx.fillRect(28, 28, 560, 92)
            ctx.fillStyle = p.accent
            ctx.fillRect(28, 28, 6, 92)
            ctx.fillStyle = p.label
            ctx.font = '800 28px monospace'
            ctx.fillText('PAVAN SANKILIRAJ // STUDIO MAP', 52, 68)
            ctx.fillStyle = p.sub
            ctx.font = '600 16px monospace'
            ctx.fillText('6 ACTIVE ZONES  ·  CLICK ANY PIN TO TELEPORT', 52, 98)

            // Compass rose bottom-left
            ctx.strokeStyle = p.label
            ctx.lineWidth = 2.5
            ctx.beginPath(); ctx.arc(92, size - 92, 34, 0, Math.PI * 2); ctx.stroke()
            ctx.fillStyle = p.accent
            ctx.beginPath()
            ctx.moveTo(92, size - 120)
            ctx.lineTo(82, size - 92)
            ctx.lineTo(102, size - 92)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = p.label
            ctx.font = '700 18px monospace'
            ctx.textAlign = 'center'
            ctx.fillText('N', 92, size - 132)
            ctx.textAlign = 'left'

            return canvas.toDataURL('image/png')
        }

        this.texture.update = () =>
        {
            const key = this.game.dayCycles?.currentAtmosphere || 'roseDusk'
            if(key === this.texture.previousKey)
                return

            let url = this.texture.cache[key]
            if(!url)
            {
                url = drawMap(key)
                this.texture.cache[key] = url
            }

            this.texture.previousKey = key
            this.texture.element.src = url
            this.texture.element.classList.add('is-visible')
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

        const playerRoundedX = Math.round(this.game.player.position.x)
        const playerRoundedY = Math.round(this.game.player.position.z)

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
