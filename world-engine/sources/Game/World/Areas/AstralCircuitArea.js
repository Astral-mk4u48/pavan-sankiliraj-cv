import * as THREE from 'three/webgpu'
import { color } from 'three/tsl'
import { InteractivePoints } from '../../InteractivePoints.js'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'
import { cloneStyledModel } from '../../CustomModelStyle.js'
import { Area } from './Area.js'
import { timeToRaceString } from '../../utilities/time.js'

// Centerline coordinates verified from circuit in areas-compressed.glb in driving order
const GATES = [
    { id: 0, label: 'START / FINISH', x: -11.25, z: -0.47,  rotY: 0,              width: 9.6, isStart: true },
    { id: 1, label: 'CP 1',           x: 37.06,  z: -47.82, rotY: -Math.PI * 0.5, width: 9.6, isStart: false },
    { id: 2, label: 'CP 2',           x: -15.45, z: -47.16, rotY: Math.PI,        width: 9.6, isStart: false },
    { id: 3, label: 'CP 3',           x: -61.81, z: -27.47, rotY: Math.PI * 0.5,  width: 9.6, isStart: false },
    { id: 4, label: 'CP 4',           x: -56.05, z: 70.52,  rotY: -Math.PI * 0.5, width: 9.6, isStart: false },
]

// Complete closed racetrack centerline polyline covering every bend and outer loop
const TRACK_LOOP = [
    [ -11.25, -0.47 ],
    [ -11.25, -22.0 ],
    [ 12.0,   -34.0 ],
    [ 37.06,  -47.82 ],
    [ 54.0,   -64.0 ],
    [ 39.7,   -80.26 ],
    [ -10.0,  -80.0 ],
    [ -15.45, -47.16 ],
    [ -38.17, -66.28 ],
    [ -58.5,  -82.2 ],
    [ -80.0,  -78.0 ],
    [ -80.0,  -45.0 ],
    [ -61.81, -27.47 ],
    [ -60.84, 15.98 ],
    [ -80.0,  40.0 ],
    [ -78.0,  66.0 ],
    [ -56.05, 70.52 ],
    [ -20.0,  44.0 ],
    [ -11.25, 16.0 ],
    [ -11.25, -0.47 ],
]

function pointToSegmentDist(px, pz, ax, az, bx, bz)
{
    const abx = bx - ax
    const abz = bz - az
    const lenSq = abx * abx + abz * abz
    if(lenSq < 1e-6)
        return Math.hypot(px - ax, pz - az)
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq))
    return Math.hypot(px - (ax + t * abx), pz - (az + t * abz))
}

const BEST_LAP_STORAGE_KEY = 'astralBestLapMs'

function createChevronStripTexture(accentHex, isStart)
{
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 512
    const ctx = canvas.getContext('2d')

    ctx.clearRect(0, 0, 128, 512)

    if(isStart)
    {
        // Subtle glowing obsidian/rose start line flush under the existing checkered gantry
        const grad = ctx.createLinearGradient(0, 0, 128, 0)
        grad.addColorStop(0, 'rgba(232, 121, 155, 0.0)')
        grad.addColorStop(0.5, 'rgba(232, 121, 155, 0.85)')
        grad.addColorStop(1, 'rgba(232, 121, 155, 0.0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, 128, 512)
        for(let y = 16; y < 512; y += 32)
        {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
            ctx.fillRect(48, y, 32, 16)
        }
    }
    else
    {
        ctx.fillStyle = 'rgba(12, 16, 24, 0.25)'
        ctx.fillRect(0, 0, 128, 512)
        ctx.strokeStyle = accentHex
        ctx.lineWidth = 10
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        for(let i = 0; i < 6; i++)
        {
            const cy = 44 + i * 84
            ctx.beginPath()
            ctx.moveTo(30, cy - 24)
            ctx.lineTo(94, cy)
            ctx.lineTo(30, cy + 24)
            ctx.stroke()
        }
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
}

export class AstralCircuitArea extends Area
{
    constructor(model)
    {
        super(model)

        // Keep entire circuit visible & ticking around every curve (never culled by old 55u radius!)
        if(this.frustum)
            this.frustum.alwaysVisible = true

        this.active = false
        this.startTime = 0
        this.elapsedMs = 0
        this.offTrackSeconds = 0
        this.blastGraceUntil = 0
        this.requireExitStart = false
        this.cleared = new Set()
        this.lastEmit = 0
        this.lastStartCross = -10
        this.bestMs = this.loadBestLap()

        this.cleanClutterAndFixRails()
        this.setSounds()
        this.setFloorCheckpoints()
        this.setPodiumAndLeaderboard()
        this.setStartPad()
        this.setAchievement()
        this.emitState()
    }

    loadBestLap()
    {
        try
        {
            const raw = localStorage.getItem(BEST_LAP_STORAGE_KEY)
            const num = raw ? parseFloat(raw) : NaN
            return Number.isFinite(num) && num > 0 ? num : null
        }
        catch
        {
            return null
        }
    }

    saveBestLap(ms)
    {
        this.bestMs = ms
        try
        {
            localStorage.setItem(BEST_LAP_STORAGE_KEY, String(Math.round(ms)))
        }
        catch
        {
            // Ignore restricted storage.
        }
    }

    removeFromHideable(object3D)
    {
        if(!object3D || !this.objects?.hideable)
            return
        const idx = this.objects.hideable.indexOf(object3D)
        if(idx !== -1)
            this.objects.hideable.splice(idx, 1)
    }

    cleanClutterAndFixRails()
    {
        // Permanently remove vertical checkpoint walls, air dancers, old timer, reset button & obstacles
        const hideTokens = [
            'checkpoint',
            'airdancer',
            'leaderboardreset',
            'text002',
            'text.002',
            'timer',
            'obstacle',
            'startinglight',
        ]

        for(const obj of this.objects.items)
        {
            const visual = obj.visual?.object3D
            const lower = (visual?.name || '').toLowerCase()

            if(hideTokens.some((tok) => lower.includes(tok)))
            {
                if(visual)
                {
                    this.removeFromHideable(visual)
                    visual.visible = false
                    visual.traverse((n) => { n.visible = false })
                    visual.removeFromParent()
                }
                const body = obj.physical?.body
                if(body && typeof body.setEnabled === 'function')
                    body.setEnabled(false)
                continue
            }

            // Fix disappearing guardrails & road surfaces around curves
            if(visual)
            {
                const isRailOrRoad = /rail|road|bumper|block|banner|jump|podium|leaderboard/.test(lower)
                visual.traverse((child) =>
                {
                    if(!child.isMesh)
                        return
                    if(isRailOrRoad)
                    {
                        child.frustumCulled = false
                        child.geometry?.computeBoundingBox?.()
                        child.geometry?.computeBoundingSphere?.()
                        if(Array.isArray(child.material))
                        {
                            for(const m of child.material)
                                if(m) m.side = THREE.DoubleSide
                        }
                        else if(child.material)
                        {
                            child.material.side = THREE.DoubleSide
                        }
                    }
                })
            }
        }

        // Remove parsed references that could linger on the scene graph
        for(const key of [ 'airDancers', 'leaderboardReset', 'timer', 'startingLights' ])
        {
            const list = this.references.items.get(key)
            if(!list) continue
            for(const node of list)
            {
                node.visible = false
                node.traverse((n) => { n.visible = false })
                node.removeFromParent()
            }
        }

        const checkpoints = this.references.items.get('checkpoints')
        if(checkpoints)
        {
            for(const node of checkpoints)
            {
                node.visible = false
                node.removeFromParent()
            }
        }
    }

    setSounds()
    {
        this.sounds = {
            checkpoint: this.game.audio.register({
                path: 'sounds/circuit/checkpoint/Win Score 1.mp3',
                autoplay: false,
                loop: false,
                volume: 0.45,
                antiSpam: 0.2,
            }),
            finish: this.game.audio.register({
                path: 'sounds/circuit/finish/Big Win Fanfare 2.mp3',
                autoplay: false,
                loop: false,
                volume: 0.5,
                antiSpam: 0.5,
            }),
        }
    }

    setFloorCheckpoints()
    {
        this.gates = []
        this.gatesGroup = new THREE.Group()
        this.gatesGroup.name = 'astralCircuitFloorGates'
        this.game.scene.add(this.gatesGroup)

        const flagScene = this.game.resources.customFlagModel?.scene

        for(const spec of GATES)
        {
            const gateGroup = new THREE.Group()
            gateGroup.position.set(spec.x, 0, spec.z)
            gateGroup.rotation.y = spec.rotY + Math.PI * 0.5

            const accentHex = spec.isStart ? '#E8799B' : '#22D3EE'

            // Flat glowing floor strip / chevron arrows strictly flush with asphalt (ZERO road blockers!)
            const stripTex = createChevronStripTexture(accentHex, spec.isStart)
            const stripMat = new THREE.MeshBasicNodeMaterial({
                map: stripTex,
                color: new THREE.Color('#FFFFFF'),
                transparent: true,
                opacity: spec.isStart ? 0.85 : 0.72,
                side: THREE.DoubleSide,
                depthWrite: false,
            })
            const strip = new THREE.Mesh(
                new THREE.PlaneGeometry(spec.isStart ? 1.5 : 2.2, spec.width),
                stripMat
            )
            strip.rotation.x = -Math.PI * 0.5
            strip.position.y = 0.08
            strip.frustumCulled = false
            gateGroup.add(strip)

            // Outer-edge CC0 marker flags placed strictly OUTSIDE red-and-white curbs (never on asphalt)
            const flagMats = []
            if(!spec.isStart && flagScene)
            {
                const curbOut = spec.width * 0.5 + 1.9
                for(const side of [ -1, 1 ])
                {
                    const flag = cloneStyledModel(flagScene, {
                        primaryColor: '#252B3B',
                        accentColor: accentHex,
                        targetHeight: 1.95,
                    })
                    if(flag)
                    {
                        flag.position.set(0, 0, side * curbOut)
                        flag.rotation.y = side > 0 ? Math.PI : 0
                        gateGroup.add(flag)
                        flag.traverse((m) =>
                        {
                            if(m.isMesh && m.material?.colorNode)
                                flagMats.push(m.material)
                        })
                    }
                }
            }

            this.gatesGroup.add(gateGroup)
            this.gates.push({
                ...spec,
                stripMat,
                flagMats,
                baseHex: accentHex,
            })
        }
    }

    setPodiumAndLeaderboard()
    {
        // Re-skin the existing 1-2-3 podium to Obsidian / Crimson
        const podiumRef = this.references.items.get('podium')?.[0]
        if(podiumRef)
        {
            podiumRef.visible = true
            const obsidianMat = new MeshDefaultMaterial({ colorNode: color('#242A3A'), hasWater: false })
            const crimsonMat = new MeshDefaultMaterial({ colorNode: color('#C93B4B'), hasWater: false })
            let meshIdx = 0
            podiumRef.traverse((child) =>
            {
                if(child.isMesh)
                {
                    child.visible = true
                    child.frustumCulled = false
                    child.material = meshIdx === 0 ? obsidianMat : crimsonMat
                    meshIdx++
                }
            })
            const body = podiumRef.userData?.object?.physical?.body
            if(body) body.setEnabled(true)
        }

        // Re-skin the leaderboard screen to a crisp live Obsidian / Rose Dusk Best-Lap display
        const boardRef = this.references.items.get('leaderboard')?.[0]
        const canvas = document.createElement('canvas')
        canvas.width = 1024
        canvas.height = 512
        this.leaderboardCanvas = canvas
        this.leaderboardTex = new THREE.CanvasTexture(canvas)
        this.leaderboardTex.colorSpace = THREE.SRGBColorSpace
        this.updateLeaderboardScreen()

        if(boardRef)
        {
            boardRef.visible = true
            boardRef.traverse((c) => { c.visible = true })
            const faceMat = new THREE.MeshBasicNodeMaterial({
                map: this.leaderboardTex,
                side: THREE.DoubleSide,
            })
            if(boardRef.isMesh)
            {
                boardRef.material = faceMat
                boardRef.frustumCulled = false
            }
            else
            {
                boardRef.traverse((child) =>
                {
                    if(child.isMesh)
                    {
                        child.material = faceMat
                        child.frustumCulled = false
                    }
                })
            }
        }
    }

    updateLeaderboardScreen()
    {
        const canvas = this.leaderboardCanvas
        if(!canvas)
            return
        const ctx = canvas.getContext('2d')

        ctx.fillStyle = '#111521'
        ctx.fillRect(0, 0, 1024, 512)

        // Top crimson / rose / cyan accent bar
        ctx.fillStyle = '#D92638'
        ctx.fillRect(0, 0, 420, 18)
        ctx.fillStyle = '#E8799B'
        ctx.fillRect(420, 0, 320, 18)
        ctx.fillStyle = '#22D3EE'
        ctx.fillRect(740, 0, 284, 18)

        ctx.strokeStyle = 'rgba(232, 121, 155, 0.48)'
        ctx.lineWidth = 6
        ctx.strokeRect(18, 30, 988, 462)

        ctx.textAlign = 'center'
        ctx.fillStyle = '#E8799B'
        ctx.font = '700 32px monospace'
        ctx.fillText('ASTRAL CIRCUIT // TIME TRIAL', 512, 108)

        ctx.fillStyle = '#94A3B8'
        ctx.font = '600 22px monospace'
        ctx.fillText('BEST LAP RECORD (LOCAL)', 512, 190)

        const bestLabel = this.bestMs !== null
            ? timeToRaceString(this.bestMs / 1000)
            : 'NO RECORD YET'
        ctx.fillStyle = this.bestMs !== null ? '#00DD72' : '#F8F9FA'
        ctx.font = '800 84px monospace'
        ctx.fillText(bestLabel, 512, 294)

        ctx.fillStyle = '#CBD5E1'
        ctx.font = '600 24px monospace'
        ctx.fillText(
            this.bestMs !== null
                ? 'DRIVE START GANTRY TO BEAT YOUR RECORD'
                : 'DRIVE START GATE TO BEGIN TIMED LAP',
            512,
            378
        )

        ctx.fillStyle = '#22D3EE'
        ctx.font = '700 20px monospace'
        ctx.fillText('4 CHECKPOINTS  ·  FULL ISLAND LOOP  ·  SAVED LOCALLY', 512, 444)

        this.leaderboardTex.needsUpdate = true
    }

    setStartPad()
    {
        this.game.interactivePoints.create(
            new THREE.Vector3(-11.47, 1.5, 7.39),
            'Start Lap',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.startLap(true)
            },
            () => { this.game.inputs.interactiveButtons.addItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) }
        )
    }

    setGateVisual(gate, tintHex)
    {
        gate.stripMat.color.set(tintHex)
    }

    notifyBlastGrace(seconds = 6.0)
    {
        this.blastGraceUntil = Math.max(this.blastGraceUntil, this.game.ticker.elapsed + seconds)
        this.offTrackSeconds = 0
    }

    findClosestTrackPoint(x, z)
    {
        let bestDistSq = Infinity
        let bestX = -11.25
        let bestZ = -0.47
        let bestTx = 0
        let bestTz = -1

        for(let i = 0; i < TRACK_LOOP.length - 1; i++)
        {
            const [ ax, az ] = TRACK_LOOP[i]
            const [ bx, bz ] = TRACK_LOOP[i + 1]
            const abx = bx - ax
            const abz = bz - az
            const lenSq = abx * abx + abz * abz
            if(lenSq < 1e-6)
                continue

            const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / lenSq))
            const px = ax + t * abx
            const pz = az + t * abz
            const dx = x - px
            const dz = z - pz
            const dSq = dx * dx + dz * dz
            if(dSq < bestDistSq)
            {
                bestDistSq = dSq
                bestX = px
                bestZ = pz
                const len = Math.sqrt(lenSq)
                bestTx = abx / len
                bestTz = abz / len
            }
        }

        return { x: bestX, z: bestZ, tx: bestTx, tz: bestTz }
    }

    recoverRoverOnTrack()
    {
        const pos = this.game.player?.position
        if(!pos || !this.game.physicalVehicle)
            return

        const nearest = this.findClosestTrackPoint(pos.x, pos.z)
        const yaw = Math.atan2(-nearest.tz, nearest.tx)
        const safePos = new THREE.Vector3(nearest.x, 2.0, nearest.z)
        this.game.physicalVehicle.moveTo(safePos, yaw)
        const body = this.game.physicalVehicle.chassis?.physical?.body
        if(body)
        {
            body.setLinvel({ x: 0, y: 0, z: 0 }, true)
            body.setAngvel({ x: 0, y: 0, z: 0 }, true)
        }
        this.notifyBlastGrace(3.0)
    }

    distanceToTrack(x, z)
    {
        let minDist = Infinity
        for(let i = 0; i < TRACK_LOOP.length - 1; i++)
        {
            const a = TRACK_LOOP[i]
            const b = TRACK_LOOP[i + 1]
            const d = pointToSegmentDist(x, z, a[0], a[1], b[0], b[1])
            if(d < minDist)
                minDist = d
        }
        return minDist
    }

    cancelLap(reason = null)
    {
        if(!this.active)
            return

        this.active = false
        this.elapsedMs = 0
        this.offTrackSeconds = 0
        this.requireExitStart = true
        this.cleared.clear()
        this.lastStartCross = this.game.ticker.elapsed

        for(const gate of this.gates)
            this.setGateVisual(gate, '#FFFFFF')

        this.emitState()

        if(reason && window.parent !== window)
        {
            window.parent.postMessage({
                type: 'folio-toast',
                id: `circuit-cancel-${Date.now()}`,
                title: 'LAP CANCELLED',
                message: reason,
            }, window.location.origin)
        }
    }

    startLap(teleportToGrid = false)
    {
        if(teleportToGrid && this.game.physicalVehicle)
        {
            const safePos = new THREE.Vector3(-13.71, 2.2, 14.7)
            this.game.physicalVehicle.moveTo(safePos, -0.16)
        }

        this.active = true
        this.startTime = performance.now()
        this.elapsedMs = 0
        this.offTrackSeconds = 0
        this.requireExitStart = false
        this.cleared.clear()
        this.lastStartCross = this.game.ticker.elapsed

        for(const gate of this.gates)
            this.setGateVisual(gate, '#FFFFFF')

        this.sounds.checkpoint.play()
        this.emitState()

        if(window.parent !== window)
        {
            window.parent.postMessage({
                type: 'folio-toast',
                id: `circuit-start-${Date.now()}`,
                title: 'ASTRAL CIRCUIT',
                message: 'Lap timer started — clear all 4 checkpoints!',
            }, window.location.origin)
        }
    }

    finishLap()
    {
        const lapMs = Math.max(1000, performance.now() - this.startTime)
        const isRecord = this.bestMs === null || lapMs < this.bestMs
        if(isRecord)
        {
            this.saveBestLap(lapMs)
            this.updateLeaderboardScreen()
        }

        this.active = false
        this.elapsedMs = lapMs
        this.offTrackSeconds = 0
        this.requireExitStart = true
        this.cleared.clear()

        for(const gate of this.gates)
            this.setGateVisual(gate, '#FFFFFF')

        this.sounds.finish.play()
        if(this.game.world.confetti)
            this.game.world.confetti.pop(this.game.player.position.clone())

        this.game.achievements?.setProgress('circuitRacer', 1)

        const formatted = timeToRaceString(lapMs / 1000)
        if(window.parent !== window)
        {
            window.parent.postMessage({
                type: 'folio-toast',
                id: `lap-done-${Date.now()}`,
                title: `LAP COMPLETE // ${formatted}`,
                message: isRecord ? 'NEW RECORD saved to podium!' : `Best: ${timeToRaceString(this.bestMs / 1000)}`,
            }, window.location.origin)
        }

        this.emitState()
    }

    emitState()
    {
        if(window.parent === window)
            return
        window.parent.postMessage({
            type: 'folio-circuit-state',
            active: this.active,
            elapsedMs: this.active ? performance.now() - this.startTime : this.elapsedMs,
            bestMs: this.bestMs,
            checkpointsCleared: this.cleared.size,
            totalCheckpoints: 4,
        }, window.location.origin)
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements?.setProgress('areas', 'circuit')
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-zone-enter', zone: 'circuit' }, window.location.origin)
        })
    }

    update()
    {
        if(!this.game.player)
            return

        const pos = this.game.player.position
        const now = this.game.ticker.elapsed

        // Auto-cancel active lap only if rover genuinely leaves the track (> 26u for >= 8s),
        // skipping accumulation during TNT blast / recovery grace windows.
        if(this.active)
        {
            if(now < this.blastGraceUntil)
            {
                this.offTrackSeconds = 0
            }
            else
            {
                const distToTrack = this.distanceToTrack(pos.x, pos.z)
                if(distToTrack > 26)
                {
                    this.offTrackSeconds += (this.game.ticker.delta || 0.016)
                    if(this.offTrackSeconds >= 8.0)
                    {
                        this.cancelLap('Left the racetrack bounds.')
                        return
                    }
                }
                else
                {
                    this.offTrackSeconds = 0
                }
            }
        }

        // Generous full-track-width trigger zone (radius 11.5) around every centerline checkpoint
        for(const gate of this.gates)
        {
            const dist = Math.hypot(pos.x - gate.x, pos.z - gate.z)
            if(dist > 11.5)
            {
                if(gate.isStart)
                    this.requireExitStart = false
                continue
            }

            if(gate.isStart)
            {
                if(this.active && this.cleared.size >= 4 && now - this.lastStartCross > 4.0)
                {
                    this.lastStartCross = now
                    this.finishLap()
                }
                else if(!this.active && !this.requireExitStart && now - this.lastStartCross > 4.0)
                {
                    this.startLap(false)
                }
            }
            else if(this.active && !this.cleared.has(gate.id))
            {
                this.cleared.add(gate.id)
                this.setGateVisual(gate, '#00DD72')
                this.sounds.checkpoint.play()
                this.emitState()
                if(window.parent !== window)
                {
                    window.parent.postMessage({
                        type: 'folio-toast',
                        id: `cp-${gate.id}-${Date.now()}`,
                        title: `CHECKPOINT ${this.cleared.size}/4`,
                        message: this.cleared.size === 4 ? 'Cross the Start/Finish gantry!' : `${gate.label} cleared!`,
                    }, window.location.origin)
                }
            }
        }

        if(this.active && now - this.lastEmit > 0.08)
        {
            this.lastEmit = now
            this.emitState()
        }
    }
}
