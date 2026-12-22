import * as THREE from 'three/webgpu'
import { color } from 'three/tsl'
import gsap from 'gsap'
import { InteractivePoints } from '../../InteractivePoints.js'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'
import { cloneStyledModel } from '../../CustomModelStyle.js'
import { Area } from './Area.js'

const RING_CENTER = { x: 75.34, z: -27.95 }

const PLAQUES = [
    {
        pos: [ 71.4, -31.8 ],
        rotY: 0.45,
        tag: 'DRSEF 2026–2027',
        title: 'Morphing Lattice Rover',
        line1: 'AI-optimized compliant lattice shell',
        line2: 'Tumbleweed-style wind locomotion',
        accent: '#E8799B',
    },
    {
        pos: [ 75.3, -33.2 ],
        rotY: 0,
        tag: 'TSA HARDWARE MODEL',
        title: 'ESP32-S3 StarkCore',
        line1: 'Embedded telemetry & radial UI',
        line2: 'Custom firmware & sensor array',
        accent: '#22D3EE',
    },
    {
        pos: [ 79.3, -31.8 ],
        rotY: -0.45,
        tag: 'INFRASTRUCTURE',
        title: 'ReBoot & astral-node',
        line1: 'Ubuntu 24.04 LTS self-hosted core',
        line2: 'Docker, PM2, Tailscale WireGuard',
        accent: '#00DD72',
    },
]

function makePlaqueTexture(spec)
{
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 320
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#121622'
    ctx.fillRect(0, 0, 512, 320)
    ctx.fillStyle = spec.accent
    ctx.fillRect(0, 0, 512, 12)
    ctx.strokeStyle = `${spec.accent}88`
    ctx.lineWidth = 4
    ctx.strokeRect(10, 10, 492, 300)

    ctx.fillStyle = spec.accent
    ctx.font = '700 22px monospace'
    ctx.fillText(spec.tag, 34, 68)

    ctx.fillStyle = '#F8F9FA'
    ctx.font = '800 34px sans-serif'
    ctx.fillText(spec.title, 34, 128)

    ctx.fillStyle = '#CBD5E1'
    ctx.font = '500 22px sans-serif'
    ctx.fillText(spec.line1, 34, 192)
    ctx.fillText(spec.line2, 34, 232)

    ctx.fillStyle = '#94A3B8'
    ctx.font = '600 18px monospace'
    ctx.fillText('DRIVE ON RING TO SCAN SPECS', 34, 286)

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
}

export class RoboticsOverlookArea extends Area
{
    constructor(model)
    {
        super(model)

        if(this.frustum)
            this.frustum.alwaysVisible = true

        this.lastScanTime = -20
        this.wasInsideRing = false

        this.cleanPitAndClutter()
        this.setFlushPlatformAndRing()
        this.setTerraceProps()
        this.setInteractivePoint()
        this.setAchievement()
    }

    cleanPitAndClutter()
    {
        // Permanently remove sunken altar props/pit walls/rocks narrowing the south approach
        const tokens = [ 'skull', 'counter', 'cube173', 'cube.173', 'physicalfixed', 'altar' ]
        for(const obj of this.objects.items)
        {
            const visual = obj.visual?.object3D
            const lower = (visual?.name || '').toLowerCase()
            if(lower.includes('zone'))
                continue
            if(lower === '' || tokens.some((tok) => lower.includes(tok)))
            {
                if(visual)
                {
                    const idx = this.objects.hideable?.indexOf(visual) ?? -1
                    if(idx !== -1) this.objects.hideable.splice(idx, 1)
                    visual.visible = false
                    visual.traverse((n) => { n.visible = false })
                    visual.removeFromParent()
                }
                const body = obj.physical?.body
                if(body && typeof body.setEnabled === 'function')
                    body.setEnabled(false)
            }
        }
        for(const key of [ 'skullEyes5', 'counter' ])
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
    }

    setFlushPlatformAndRing()
    {
        this.group = new THREE.Group()
        this.group.name = 'roboticsOverlookGroup'
        this.game.scene.add(this.group)

        // Cap the sunken pit with a flush, level, drivable Obsidian/Slate platform + matching Rapier flat collider
        const platformGroup = new THREE.Group()
        const capMat = new MeshDefaultMaterial({
            colorNode: color('#222838'),
            hasCoreShadows: true,
            hasDropShadows: true,
            hasLightBounce: true,
            hasFog: true,
            hasWater: false,
        })
        const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.24, 36), capMat)
        capMesh.position.y = -0.04 // Top surface sits strictly flush at y = +0.08
        capMesh.receiveShadow = true
        capMesh.castShadow = true
        platformGroup.add(capMesh)

        const trimDeck = this.game.resources.customPlatformModel?.scene
            ? cloneStyledModel(this.game.resources.customPlatformModel.scene, {
                primaryColor: '#252C3E',
                accentColor: '#22D3EE',
                targetWidth: 8.4,
                targetHeight: 0.14,
                targetDepth: 8.4,
            })
            : null
        if(trimDeck)
        {
            trimDeck.position.y = -0.06
            platformGroup.add(trimDeck)
        }

        // Fixed flat collider spanning the entire pit so the rover drives smoothly on/off from any 360° angle
        this.game.objects.add(
            { model: platformGroup, updateMaterials: false, castShadow: true, receiveShadow: true },
            {
                type: 'fixed',
                position: { x: RING_CENTER.x, y: 0, z: RING_CENTER.z },
                friction: 0.5,
                colliders: [
                    { shape: 'cuboid', parameters: [ 5.8, 0.25, 5.8 ], position: { x: 0, y: -0.17, z: 0 }, category: 'floor' },
                ],
            }
        )

        // Concentric glowing scan rings flush on top of the capped platform
        const ringOuter = new THREE.Mesh(
            new THREE.RingGeometry(2.6, 3.05, 48),
            new THREE.MeshBasicNodeMaterial({
                color: new THREE.Color('#E8799B'),
                side: THREE.DoubleSide,
            })
        )
        ringOuter.rotation.x = -Math.PI * 0.5
        ringOuter.position.set(RING_CENTER.x, 0.12, RING_CENTER.z)
        this.group.add(ringOuter)

        const ringInner = new THREE.Mesh(
            new THREE.RingGeometry(1.5, 1.82, 48),
            new THREE.MeshBasicNodeMaterial({
                color: new THREE.Color('#22D3EE'),
                side: THREE.DoubleSide,
            })
        )
        ringInner.rotation.x = -Math.PI * 0.5
        ringInner.position.set(RING_CENTER.x, 0.13, RING_CENTER.z)
        this.group.add(ringInner)

        this.scanWaveMat = new THREE.MeshBasicNodeMaterial({
            color: new THREE.Color('#22D3EE'),
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
            depthWrite: false,
        })
        this.scanWave = new THREE.Mesh(
            new THREE.CylinderGeometry(2.9, 2.9, 3.6, 36, 1, true),
            this.scanWaveMat
        )
        this.scanWave.position.set(RING_CENTER.x, 1.9, RING_CENTER.z)
        this.group.add(this.scanWave)
    }

    setTerraceProps()
    {
        const slateMat = new MeshDefaultMaterial({
            colorNode: color('#252B3B'),
            hasCoreShadows: true,
            hasDropShadows: true,
            hasLightBounce: true,
            hasFog: true,
            hasWater: false,
        })

        // Gently hovering CC0 low-poly drone centerpiece over the scan ring
        const droneScene = this.game.resources.customDroneModel?.scene
        if(droneScene)
        {
            this.hoverDrone = cloneStyledModel(droneScene, {
                primaryColor: '#252B3B',
                accentColor: '#22D3EE',
                targetHeight: 1.45,
            })
            if(this.hoverDrone)
            {
                this.hoverDrone.position.set(RING_CENTER.x, 3.1, RING_CENTER.z)
                this.group.add(this.hoverDrone)
            }
        }

        // Flanking CC0 server tower & crate accents around the north arc (leaving south exit wide open!)
        const serverScene = this.game.resources.customServerModel?.scene
        if(serverScene)
        {
            for(const [ sx, sz, acc ] of [ [ 69.2, -32.2, '#E8799B' ], [ 81.4, -32.2, '#22D3EE' ] ])
            {
                const tower = cloneStyledModel(serverScene, {
                    primaryColor: '#242A3A',
                    accentColor: acc,
                    targetHeight: 3.1,
                })
                if(tower)
                {
                    tower.position.set(sx, 0, sz)
                    this.group.add(tower)
                }
            }
        }

        // Equipment plinths using CC0 tech-crate.glb + 3 canvas holo-plaques
        const crateScene = this.game.resources.customCrateModel?.scene
        for(const spec of PLAQUES)
        {
            const pGroup = new THREE.Group()
            pGroup.position.set(spec.pos[0], 0.06, spec.pos[1])
            pGroup.rotation.y = spec.rotY

            if(crateScene)
            {
                const plinth = cloneStyledModel(crateScene, {
                    primaryColor: '#2A3142',
                    accentColor: spec.accent,
                    targetWidth: 1.8,
                    targetHeight: 0.78,
                    targetDepth: 0.9,
                })
                if(plinth) pGroup.add(plinth)
            }

            const board = new THREE.Mesh(
                new THREE.BoxGeometry(2.6, 1.66, 0.14),
                slateMat
            )
            board.position.y = 1.62
            board.castShadow = true
            pGroup.add(board)

            const face = new THREE.Mesh(
                new THREE.PlaneGeometry(2.44, 1.5),
                new THREE.MeshBasicNodeMaterial({ map: makePlaqueTexture(spec) })
            )
            face.position.set(0, 1.62, 0.08)
            pGroup.add(face)

            this.group.add(pGroup)
        }
    }

    setInteractivePoint()
    {
        this.game.interactivePoints.create(
            new THREE.Vector3(RING_CENTER.x, 1.5, RING_CENTER.z),
            'Scan Specs',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.triggerScan()
            },
            () => { this.game.inputs.interactiveButtons.addItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) }
        )
    }

    triggerScan()
    {
        this.lastScanTime = this.game.ticker.elapsed
        if(this.scanWave && this.scanWaveMat)
        {
            this.scanWave.scale.set(1, 0.1, 1)
            this.scanWaveMat.opacity = 0.72
            gsap.to(this.scanWave.scale, { x: 1.35, y: 1.5, z: 1.35, duration: 0.9, ease: 'power2.out', overwrite: true })
            gsap.to(this.scanWaveMat, { opacity: 0.16, duration: 1.1, ease: 'power2.out', overwrite: true })
        }

        this.game.achievements?.setProgress('areas', 'overlook')
        if(window.parent !== window)
        {
            window.parent.postMessage({ type: 'folio-zone-enter', zone: 'overlook' }, window.location.origin)
            window.parent.postMessage({
                type: 'folio-toast',
                id: `overlook-scan-${Date.now()}`,
                title: 'SCAN COMPLETE',
                message: 'Robotics Overlook hardware specs loaded.',
            }, window.location.origin)
            window.parent.postMessage({ type: 'folio-open-overlook' }, window.location.origin)
        }
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements?.setProgress('areas', 'overlook')
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-zone-enter', zone: 'overlook' }, window.location.origin)
        })
    }

    update()
    {
        if(!this.game.player)
            return

        const t = this.game.ticker.elapsed
        if(this.hoverDrone)
        {
            this.hoverDrone.position.y = 3.1 + Math.sin(t * 1.8) * 0.25
            this.hoverDrone.rotation.y = t * 0.65
        }

        if(this.scanWaveMat && t - this.lastScanTime > 1.5)
            this.scanWaveMat.opacity = 0.12 + Math.sin(t * 2.1) * 0.06

        const pos = this.game.player.position
        const dist = Math.hypot(pos.x - RING_CENTER.x, pos.z - RING_CENTER.z)
        const inside = dist < 3.4

        if(inside && !this.wasInsideRing && t - this.lastScanTime > 5.0)
            this.triggerScan()

        this.wasInsideRing = inside
    }
}
