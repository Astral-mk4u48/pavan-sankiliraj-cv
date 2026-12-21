import { clamp } from 'three/src/math/MathUtils.js'
import { Game } from './Game.js'

const MAP_PALETTES = {
    roseDusk: {
        waterDeep: '#2A2F5C',
        waterShallow: '#4E6E8E',
        land: '#3F6A58',
        path: '#B7A79B',
        grid: 'rgba(255, 224, 232, 0.08)',
        accent: '#E03E4E',
        beacon: '#00DD72',
        label: '#F3EEE8',
        sub: '#E6B8C4',
    },
    goldenDay: {
        waterDeep: '#1E4E79',
        waterShallow: '#42A8A8',
        land: '#4FA06A',
        path: '#D6C7B7',
        grid: 'rgba(255, 255, 255, 0.14)',
        accent: '#D92638',
        beacon: '#00DD72',
        label: '#FFFFFF',
        sub: '#E6F2F5',
    },
    midnightLab: {
        waterDeep: '#101B38',
        waterShallow: '#224570',
        land: '#284C50',
        path: '#6E7A8D',
        grid: 'rgba(130, 185, 255, 0.10)',
        accent: '#E03E4E',
        beacon: '#00DD72',
        label: '#E6F0FF',
        sub: '#9CB8E0',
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
            { name: 'Spawn — Pavan Sankiliraj', respawnName: 'landing', offset: { x: 0.0, y: 0.0 } },
            { name: 'Projects Boulevard', respawnName: 'projects', offset: { x: 0.0, y: -0.02 } },
            { name: 'astral-node Lab', respawnName: 'lab', offset: { x: -0.02, y: 0.0 } },
            { name: 'Physics Sandbox', respawnName: 'bowling', offset: { x: -0.04, y: 0.02 } },
            { name: 'Contact & Recognition', respawnName: 'social', offset: { x: 0.0, y: -0.03 } },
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
            element.innerHTML = html
            element.style.left = `${(mapPosition.x + item.offset.x) * 100}%`
            element.style.top = `${(mapPosition.y + item.offset.y) * 100}%`
            element.style.zIndex = Math.round(mapPosition.y * 1000)
            
            this.element.append(element)

            element.addEventListener('click', () =>
            {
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

            // Deep water backdrop
            const bg = ctx.createRadialGradient(size * 0.56, size * 0.56, 80, size * 0.5, size * 0.5, size * 0.72)
            bg.addColorStop(0, p.waterShallow)
            bg.addColorStop(1, p.waterDeep)
            ctx.fillStyle = bg
            ctx.fillRect(0, 0, size, size)

            // Stylized topographic coordinate grid
            ctx.strokeStyle = p.grid
            ctx.lineWidth = 1.5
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

            // Main island landmass centered over the 5 real world zones
            const toPx = (wx, wz) =>
            {
                const m = this.worldToMap({ x: wx, z: wz })
                return [ m.x * size, m.y * size ]
            }

            ctx.fillStyle = p.waterShallow
            ctx.beginPath()
            ctx.ellipse(size * 0.64, size * 0.62, size * 0.30, size * 0.35, -0.18, 0, Math.PI * 2)
            ctx.fill()

            ctx.fillStyle = p.land
            ctx.beginPath()
            ctx.moveTo(...toPx(12, -32))
            ctx.quadraticCurveTo(...toPx(48, -34), ...toPx(58, -4))
            ctx.quadraticCurveTo(...toPx(66, 36), ...toPx(56, 62))
            ctx.quadraticCurveTo(...toPx(28, 76), ...toPx(8, 66))
            ctx.quadraticCurveTo(...toPx(0, 36), ...toPx(4, 12))
            ctx.quadraticCurveTo(...toPx(2, -16), ...toPx(12, -32))
            ctx.closePath()
            ctx.fill()

            // Flagstone arterial roads connecting Spawn -> Projects -> Lab -> Contact & Sandbox
            const roads = [
                [ [39.53, 37.83], [35.78, 17.57] ],
                [ [35.78, 17.57], [17.88, 18.80] ],
                [ [35.78, 17.57], [25.67, -14.47] ],
                [ [39.53, 37.83], [21.30, 62.22] ],
            ]
            ctx.strokeStyle = p.path
            ctx.lineWidth = 24
            ctx.lineCap = 'round'
            for(const [ a, b ] of roads)
            {
                const [ ax, ay ] = toPx(a[0], a[1])
                const [ bx, by ] = toPx(b[0], b[1])
                ctx.beginPath()
                ctx.moveTo(ax, ay)
                ctx.lineTo(bx, by)
                ctx.stroke()
            }

            // Clearing rings around each real zone
            for(const item of this.locations.items)
            {
                const r = this.game.respawns.getByName(item.respawnName)
                if(!r)
                    continue
                const [ zx, zy ] = toPx(r.position.x, r.position.z)
                ctx.fillStyle = p.path
                ctx.beginPath()
                ctx.arc(zx, zy, 34, 0, Math.PI * 2)
                ctx.fill()
                ctx.strokeStyle = item.respawnName === 'lab' ? p.beacon : p.accent
                ctx.lineWidth = 4
                ctx.beginPath()
                ctx.arc(zx, zy, 22, 0, Math.PI * 2)
                ctx.stroke()
            }

            // Map header stamp
            ctx.fillStyle = p.label
            ctx.font = '700 30px monospace'
            ctx.fillText('PAVAN SANKILIRAJ // STUDIO MAP', 46, 68)
            ctx.fillStyle = p.sub
            ctx.font = '500 18px monospace'
            ctx.fillText('5 INTERACTIVE ZONES  ·  CLICK ANY PIN TO TELEPORT', 46, 100)

            // Compass rose bottom-left
            ctx.strokeStyle = p.label
            ctx.lineWidth = 2.5
            ctx.beginPath()
            ctx.arc(92, size - 92, 34, 0, Math.PI * 2)
            ctx.stroke()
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
        // Use N for Map so M/L stay dedicated to audio mute without conflict.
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