import * as THREE from 'three/webgpu'
import { color, uniform, vec3 } from 'three/tsl'
import { InteractivePoints } from '../../InteractivePoints.js'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'
import { Area } from './Area.js'
import { createRecognitionPlaqueTexture } from '../../CanvasCardTexture.js'
import { cloneStyledModel } from '../../CustomModelStyle.js'
import portfolioData from '../../../data/portfolio.generated.json'

/**
 * Dedicated astral-node Homelab & Linux Terminal zone.
 * Legacy duplicate project carousel/cauldron meshes are hidden so
 * ProjectsArea remains the single flagship Projects Showcase.
 */
export class LabArea extends Area
{
    static STATE_CLOSED = 5

    constructor(model)
    {
        super(model)

        this.state = LabArea.STATE_CLOSED

        this.hideDuplicateCarousel()
        this.setTerminalPoint()
        this.setAstralNodeLandmark()
        this.setAchievement()
    }

    hideDuplicateCarousel()
    {
        // Keep only the subtle ground carpet and zone triggers; remove legacy GLB objects from
        // objects.hideable AND scene so Area.frustum.test() can NEVER make them reappear.
        for(const obj of this.objects.items)
        {
            const visual = obj.visual?.object3D
            const lower = (visual?.name || '').toLowerCase()
            if(lower.includes('carpet') || lower.includes('zone'))
                continue

            if(visual)
            {
                const idx = this.objects.hideable?.indexOf(visual) ?? -1
                if(idx !== -1) this.objects.hideable.splice(idx, 1)
                visual.visible = false
                visual.traverse((node) => { node.visible = false })
                visual.removeFromParent()
            }
            const body = obj.physical?.body
            if(body && typeof body.setEnabled === 'function')
                body.setEnabled(false)
        }
    }

    setTerminalPoint()
    {
        const pointRef = this.references.items.get('interactivePoint')?.[0]
        const pos = pointRef ? pointRef.position.clone() : new THREE.Vector3(17.5, 1.5, 17.5)

        this.interactivePoint = this.game.interactivePoints.create(
            pos,
            'Terminal [T]',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                if(window.parent !== window)
                    window.parent.postMessage({ type: 'folio-open-terminal' }, window.location.origin)
            },
            () => { this.game.inputs.interactiveButtons.addItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) }
        )
    }

    close()
    {
        // Kept for compatibility with folio-teleport cleanup hooks.
    }

    setAstralNodeLandmark()
    {
        // Positioned clear of respawnLab (17.88, 18.80) and the Floor Timeline strip.
        const boothPos = new THREE.Vector3(22.2, 0, 14.8)
        const boothGroup = new THREE.Group()
        boothGroup.position.copy(boothPos)
        boothGroup.rotation.y = Math.PI * 0.14

        // Dark obsidian / brushed-metal architectural palette with crimson & emerald hardware accents.
        const stoneMat = new MeshDefaultMaterial({ colorNode: color('#2A3142'), hasWater: false })
        const stoneTrimMat = new MeshDefaultMaterial({ colorNode: color('#1B202E'), hasWater: false })
        const metalMat = new MeshDefaultMaterial({ colorNode: color('#47526A'), hasWater: false })
        const crimsonMat = new MeshDefaultMaterial({ colorNode: color('#C93B4B'), hasWater: false })
        const cabinetMat = new MeshDefaultMaterial({ colorNode: color('#202635'), hasWater: false })

        // Stepped beveled plinth
        const plinthLow = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.5), stoneTrimMat)
        plinthLow.position.y = 0.11
        plinthLow.castShadow = true
        plinthLow.receiveShadow = true
        boothGroup.add(plinthLow)

        const plinthTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 2.15), stoneMat)
        plinthTop.position.y = 0.33
        plinthTop.castShadow = true
        plinthTop.receiveShadow = true
        boothGroup.add(plinthTop)

        // Brushed-steel corner posts supporting the canopy
        const postPositions = [
            [-1.32, -0.88], [1.32, -0.88], [-1.32, 0.88], [1.32, 0.88],
        ]
        for(const [ px, pz ] of postPositions)
        {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.3, 0.16), metalMat)
            post.position.set(px, 2.08, pz)
            post.castShadow = true
            post.receiveShadow = true
            boothGroup.add(post)

            const footing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), crimsonMat)
            footing.position.set(px, 0.52, pz)
            boothGroup.add(footing)
        }

        // Crossbeams & roof canopy
        const beamFront = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.14, 0.16), stoneTrimMat)
        beamFront.position.set(0, 3.68, 0.88)
        beamFront.castShadow = true
        boothGroup.add(beamFront)
        const beamBack = beamFront.clone()
        beamBack.position.z = -0.88
        boothGroup.add(beamBack)

        const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.18, 2.55), stoneTrimMat)
        roofSlab.position.set(0, 3.86, 0)
        roofSlab.rotation.x = 0.08
        roofSlab.castShadow = true
        roofSlab.receiveShadow = true
        boothGroup.add(roofSlab)

        const fascia = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.12, 0.12), crimsonMat)
        fascia.position.set(0, 3.79, 1.24)
        boothGroup.add(fascia)

        // Recessed server rack cabinet using CC0 server-tower.glb paired with Obsidian/Crimson frame
        const serverScene = this.game.resources.customServerModel?.scene
        const cc0Tower = serverScene
            ? cloneStyledModel(serverScene, {
                primaryColor: '#202635',
                accentColor: '#C93B4B',
                targetWidth: 1.75,
                targetHeight: 2.95,
                targetDepth: 1.05,
            })
            : null
        if(cc0Tower)
        {
            cc0Tower.position.set(-0.35, 0.44, -0.18)
            boothGroup.add(cc0Tower)
        }
        else
        {
            const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.95, 1.05), cabinetMat)
            cabinet.position.set(-0.35, 1.92, -0.18)
            cabinet.castShadow = true
            cabinet.receiveShadow = true
            boothGroup.add(cabinet)
        }

        const sideRailL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.98, 1.08), crimsonMat)
        sideRailL.position.set(-1.22, 1.92, -0.18)
        boothGroup.add(sideRailL)
        const sideRailR = sideRailL.clone()
        sideRailR.position.x = 0.52
        boothGroup.add(sideRailR)

        // Blinking #00DD72 status LEDs
        this.astralLeds = []
        for(let i = 0; i < 6; i++)
        {
            const y = 1.02 + i * 0.38
            const bay = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 0.05), metalMat)
            bay.position.set(-0.35, y, 0.35)
            boothGroup.add(bay)

            const intensity = uniform(i % 2 === 0 ? 1.35 : 0.35)
            const ledMat = new THREE.MeshBasicNodeMaterial({
                colorNode: vec3(0, 0.87, 0.45).mul(intensity),
            })
            const led = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.03), ledMat)
            led.position.set(0.22, y, 0.38)
            boothGroup.add(led)
            this.astralLeds.push({ intensity, phase: i * 1.15 })
        }

        // Static canvas-textured live-node telemetry screen (drawn ONCE)
        const screenCanvas = document.createElement('canvas')
        screenCanvas.width = 512
        screenCanvas.height = 512
        const sctx = screenCanvas.getContext('2d')
        sctx.fillStyle = '#141926'
        sctx.fillRect(0, 0, 512, 512)
        sctx.fillStyle = '#C93B4B'
        sctx.fillRect(0, 0, 512, 16)
        sctx.fillStyle = '#00DD72'
        sctx.fillRect(360, 0, 152, 16)
        sctx.fillStyle = '#00DD72'
        sctx.font = '700 26px monospace'
        sctx.fillText('ASTRAL-NODE', 36, 72)
        sctx.fillStyle = '#F3EEE8'
        sctx.font = '700 32px sans-serif'
        sctx.fillText('Homelab Telemetry', 36, 118)
        sctx.fillStyle = '#334155'
        sctx.fillRect(36, 144, 440, 2)
        const specs = [
            ['OS', 'Ubuntu 24.04 LTS'],
            ['RUNTIME', 'Docker + PM2'],
            ['MESH', 'Tailscale WireGuard'],
            ['STORAGE', '1.6 TB Local NVMe/HDD'],
            ['SHELL', 'Press [T] for Terminal'],
        ]
        specs.forEach(([label, value], idx) =>
        {
            const y = 200 + idx * 54
            sctx.fillStyle = '#94A3B8'
            sctx.font = '600 18px monospace'
            sctx.fillText(label, 36, y)
            sctx.fillStyle = label === 'SHELL' ? '#22D3EE' : '#F3EEE8'
            sctx.font = '600 21px monospace'
            sctx.fillText(value, 155, y)
        })
        sctx.fillStyle = '#E8799B'
        sctx.font = '600 18px monospace'
        sctx.fillText('PRESS E FOR TELEMETRY MODAL', 36, 474)
        const screenTex = new THREE.CanvasTexture(screenCanvas)
        screenTex.colorSpace = THREE.SRGBColorSpace

        const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.04, 0.1), stoneTrimMat)
        screenFrame.position.set(0.92, 1.98, 0.12)
        boothGroup.add(screenFrame)
        const screenFace = new THREE.Mesh(
            new THREE.PlaneGeometry(0.74, 0.94),
            new THREE.MeshBasicNodeMaterial({ map: screenTex })
        )
        screenFace.position.set(0.92, 1.98, 0.18)
        boothGroup.add(screenFace)

        // Rotating telemetry dish on canopy
        this.astralDish = new THREE.Group()
        this.astralDish.position.set(-0.35, 4.35, -0.1)
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.65, 12), metalMat)
        mast.position.y = -0.25
        this.astralDish.add(mast)
        const dishMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.14, 0.24, 20), stoneMat)
        dishMesh.rotation.x = 0.55
        dishMesh.castShadow = true
        this.astralDish.add(dishMesh)
        const feed = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 10, 10),
            new THREE.MeshBasicNodeMaterial({ colorNode: vec3(0, 1.35, 0.72) })
        )
        feed.position.set(0, 0.18, 0.2)
        this.astralDish.add(feed)
        boothGroup.add(this.astralDish)

        // Fixed collider so the rover cannot clip into the booth
        this.game.objects.add(
            { model: boothGroup, updateMaterials: false, castShadow: true, receiveShadow: true },
            {
                type: 'fixed',
                position: boothPos.clone(),
                rotation: boothGroup.quaternion.clone(),
                colliders: [
                    { shape: 'cuboid', parameters: [ 1.65, 1.9, 1.2 ], position: { x: 0, y: 1.9, z: 0 } },
                ],
            }
        )

        // Interactive pad opening astral-node-telemetry modal
        this.game.interactivePoints.create(
            new THREE.Vector3(22.2, 1.2, 16.9),
            'astral-node',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                if(window.parent !== window)
                    window.parent.postMessage({ type: 'folio-open-project', slug: 'astral-node-telemetry' }, window.location.origin)
                else
                    window.open('https://astral-node-telemetry.vercel.app', '_blank')
            },
            () => { this.game.inputs.interactiveButtons.addItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) }
        )

        // DRSEF 3rd Place Winner recognition plaque
        const drsefItem = portfolioData.RECOGNITION?.find((r) => r.organization?.includes('DRSEF')) || portfolioData.RECOGNITION?.[0]
        if(drsefItem)
        {
            const plaquePos = new THREE.Vector3(25.4, 0, 17.4)
            const plaqueTex = createRecognitionPlaqueTexture(drsefItem)
            const plaqueGroup = new THREE.Group()
            plaqueGroup.position.copy(plaquePos)
            plaqueGroup.rotation.y = Math.PI * 0.08

            const baseStone = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 0.72), stoneMat)
            baseStone.position.y = 0.14
            baseStone.castShadow = true
            baseStone.receiveShadow = true
            plaqueGroup.add(baseStone)

            for(const px of [ -1.0, 1.0 ])
            {
                const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 0.16), metalMat)
                pillar.position.set(px, 1.15, 0)
                pillar.castShadow = true
                plaqueGroup.add(pillar)
            }

            const cap = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.14, 0.34), crimsonMat)
            cap.position.set(0, 2.32, 0)
            cap.castShadow = true
            plaqueGroup.add(cap)

            const frame = new THREE.Mesh(new THREE.BoxGeometry(2.78, 1.62, 0.16), stoneTrimMat)
            frame.position.set(0, 1.48, 0)
            frame.castShadow = true
            frame.receiveShadow = true
            plaqueGroup.add(frame)

            const face = new THREE.Mesh(
                new THREE.PlaneGeometry(2.6, 1.42),
                new THREE.MeshBasicNodeMaterial({ map: plaqueTex })
            )
            face.position.set(0, 1.48, 0.09)
            plaqueGroup.add(face)

            this.game.objects.add(
                { model: plaqueGroup, updateMaterials: false, castShadow: true, receiveShadow: true },
                {
                    type: 'fixed',
                    position: plaquePos.clone(),
                    rotation: plaqueGroup.quaternion.clone(),
                    colliders: [
                        { shape: 'cuboid', parameters: [ 1.38, 1.2, 0.32 ], position: { x: 0, y: 1.2, z: 0 } },
                    ],
                }
            )
        }
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements?.setProgress('areas', 'lab')
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-zone-enter', zone: 'lab' }, window.location.origin)
        })
    }

    update()
    {
        if(this.astralDish)
            this.astralDish.rotation.y += this.game.ticker.deltaScaled * 0.7

        if(this.astralLeds)
        {
            const t = this.game.ticker.elapsed
            for(const led of this.astralLeds)
                led.intensity.value = Math.sin(t * 2.4 + led.phase) > 0.1 ? 2.1 : 0.25
        }
    }
}
