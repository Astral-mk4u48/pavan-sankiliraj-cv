import * as THREE from 'three/webgpu'
import { color, uniform, vec3 } from 'three/tsl'
import { InteractivePoints } from '../../InteractivePoints.js'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'
import { cloneStyledModel } from '../../CustomModelStyle.js'
import { Area } from './Area.js'

function createLabelCanvasTexture(title, subtitle, accentHex)
{
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 160
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#141824'
    ctx.fillRect(0, 0, 512, 160)
    ctx.fillStyle = accentHex
    ctx.fillRect(0, 0, 512, 12)
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 4
    ctx.strokeRect(2, 2, 508, 156)

    ctx.fillStyle = '#F3EEE8'
    ctx.font = '800 42px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, 256, 72)

    ctx.fillStyle = accentHex
    ctx.font = '700 22px monospace'
    ctx.fillText(subtitle, 256, 122)

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
}

export class SocialArea extends Area
{
    constructor(model)
    {
        super(model)

        const centerRef = this.references.items.get('center')?.[0]
        this.center = centerRef
            ? centerRef.position.clone()
            : new THREE.Vector3(25.95, 1.54, -18.09)

        this.sculptures = []
        this.serverLeds = []

        if(this.game.debug.active)
        {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: 'Contact Plaza',
                expanded: false,
            })
        }

        this.setPlazaBase()
        this.setPedestals()
        this.setAchievement()
    }

    /**
     * Override Area.setObjects so none of Bruno's legacy social tiles
     * (LinkedIn, X, OnlyFans, statue, fans, etc.) are ever added to physics or the scene.
     */
    setObjects()
    {
        this.objects = { items: [], hideable: [] }

        const children = [ ...this.model.children ]
        for(const child of children)
        {
            const isRef = /^ref(Center|ZoneBounding|ZoneFrustum)/i.test(child.name)
            if(isRef)
            {
                child.position.add(this.model.position)
                this.references.parse(child)
            }
            else
            {
                child.visible = false
                child.traverse((node) => { node.visible = false })
                child.removeFromParent()
            }
        }
    }

    setPlazaBase()
    {
        const plazaMat = new MeshDefaultMaterial({ colorNode: color('#1E2433'), hasWater: false })
        const trimMat = new MeshDefaultMaterial({ colorNode: color('#343D52'), hasWater: false })
        const accentRingMat = new THREE.MeshBasicNodeMaterial({
            colorNode: vec3(0.91, 0.47, 0.61).mul(1.15)
        })

        const baseGroup = new THREE.Group()
        baseGroup.position.set(this.center.x, 0.01, this.center.z)

        // Subtle dark obsidian circular plaza deck
        const outerDisk = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.5, 0.08, 48), plazaMat)
        outerDisk.position.y = 0.02
        outerDisk.receiveShadow = true
        baseGroup.add(outerDisk)

        const innerRing = new THREE.Mesh(new THREE.RingGeometry(6.8, 7.55, 48), trimMat)
        innerRing.rotation.x = -Math.PI * 0.5
        innerRing.position.y = 0.068
        innerRing.receiveShadow = true
        baseGroup.add(innerRing)

        const centerGlow = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.32, 36), accentRingMat)
        centerGlow.rotation.x = -Math.PI * 0.5
        centerGlow.position.y = 0.072
        baseGroup.add(centerGlow)

        // Central obsidian compass beacon plinth (low-profile so sightlines stay wide open)
        const centerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 0.34, 8), trimMat)
        centerBase.position.y = 0.22
        centerBase.castShadow = true
        centerBase.receiveShadow = true
        baseGroup.add(centerBase)

        const emblemScene = this.game.resources.customEmblemModel?.scene
        const emblem = emblemScene
            ? cloneStyledModel(emblemScene, {
                primaryColor: '#252B3B',
                accentColor: '#E8799B',
                targetHeight: 0.95,
            })
            : new THREE.Mesh(
                new THREE.OctahedronGeometry(0.36, 0),
                new THREE.MeshBasicNodeMaterial({ colorNode: vec3(0.91, 0.47, 0.61).mul(1.3) })
            )
        emblem.position.y = emblemScene ? 0.56 : 0.92
        baseGroup.add(emblem)
        this.sculptures.push({ group: emblem, baseY: emblem.position.y, phase: 0, rotSpeed: 0.65, bobAmp: 0.08 })

        this.game.scene.add(baseGroup)
        this.objects.hideable.push(baseGroup)
    }

    buildSculpture(id)
    {
        const group = new THREE.Group()
        const matte = (hex) => new MeshDefaultMaterial({ colorNode: color(hex), hasWater: false })
        const glow = (r, g, b, mult = 1.45) => new THREE.MeshBasicNodeMaterial({ colorNode: vec3(r, g, b).mul(mult) })

        if(id === 'email')
        {
            // Beveled 3D envelope with angled flap and glowing rose/crimson wax seal
            const body = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.88, 0.22), matte('#F3EEE8'))
            body.castShadow = true
            body.receiveShadow = true
            group.add(body)

            const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.25), matte('#E8799B'))
            flapL.position.set(-0.28, 0.22, 0.02)
            flapL.rotation.z = -0.52
            group.add(flapL)

            const flapR = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.25), matte('#E8799B'))
            flapR.position.set(0.28, 0.22, 0.02)
            flapR.rotation.z = 0.52
            group.add(flapR)

            const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16), glow(0.92, 0.24, 0.34, 1.55))
            seal.rotation.x = Math.PI * 0.5
            seal.position.set(0, -0.02, 0.14)
            group.add(seal)
        }
        else if(id === 'message')
        {
            // Sculpted speech bubble + stylized paper-plane signal wing
            const bubble = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.86, 0.28), matte('#2E3A54'))
            bubble.castShadow = true
            bubble.receiveShadow = true
            group.add(bubble)

            const border = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 0.31), glow(0.22, 0.74, 0.97, 1.35))
            border.position.y = 0.43
            group.add(border)

            const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 4), matte('#2E3A54'))
            tail.position.set(-0.34, -0.52, 0)
            tail.rotation.z = Math.PI
            tail.rotation.y = Math.PI * 0.25
            group.add(tail)

            // Stylized low-poly paper plane crest flying out of the bubble
            const plane = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 3), glow(0.38, 0.65, 0.98, 1.4))
            plane.rotation.z = -Math.PI * 0.36
            plane.position.set(0.1, 0.02, 0.22)
            group.add(plane)
        }
        else if(id === 'github')
        {
            // Crisp beveled </> code brackets emblem
            const bracketMat = matte('#F3EEE8')
            const slashMat = glow(0.91, 0.47, 0.61, 1.4)

            // Left bracket '<'
            const lTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.22), bracketMat)
            lTop.position.set(-0.48, 0.18, 0)
            lTop.rotation.z = 0.58
            lTop.castShadow = true
            group.add(lTop)
            const lBot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.22), bracketMat)
            lBot.position.set(-0.48, -0.18, 0)
            lBot.rotation.z = -0.58
            lBot.castShadow = true
            group.add(lBot)

            // Center slash '/'
            const slash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.02, 0.24), slashMat)
            slash.rotation.z = -0.26
            group.add(slash)

            // Right bracket '>'
            const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.22), bracketMat)
            rTop.position.set(0.48, 0.18, 0)
            rTop.rotation.z = -0.58
            rTop.castShadow = true
            group.add(rTop)
            const rBot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.22), bracketMat)
            rBot.position.set(0.48, -0.18, 0)
            rBot.rotation.z = 0.58
            rBot.castShadow = true
            group.add(rBot)
        }
        else if(id === 'discord')
        {
            // Minimalist visor / controller crest in indigo & slate with two glowing visor pips
            const shell = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.78, 0.34), matte('#5B62E6'))
            shell.castShadow = true
            shell.receiveShadow = true
            group.add(shell)

            const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.52, 8), matte('#464CC7'))
            gripL.position.set(-0.5, -0.34, 0)
            gripL.rotation.z = 0.22
            group.add(gripL)

            const gripR = gripL.clone()
            gripR.position.x = 0.5
            gripR.rotation.z = -0.22
            group.add(gripR)

            const visor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.36, 0.12), matte('#1A1E33'))
            visor.position.set(0, 0.04, 0.16)
            group.add(visor)

            const eyeMat = glow(0.88, 0.91, 1.0, 1.65)
            const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), eyeMat)
            eyeL.rotation.x = Math.PI * 0.5
            eyeL.position.set(-0.24, 0.04, 0.22)
            group.add(eyeL)
            const eyeR = eyeL.clone()
            eyeR.position.x = 0.24
            group.add(eyeR)
        }
        else if(id === 'server')
        {
            // Mini astral-node server-rack tower with 4 bays and blinking cyan/emerald LED bars
            const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.38, 0.68), matte('#222938'))
            chassis.castShadow = true
            chassis.receiveShadow = true
            group.add(chassis)

            const railMat = matte('#475569')
            for(const rx of [ -0.44, 0.44 ])
            {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.42, 0.72), railMat)
                rail.position.x = rx
                group.add(rail)
            }

            const cap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.76), matte('#0EA5E9'))
            cap.position.y = 0.72
            group.add(cap)

            for(let i = 0; i < 4; i++)
            {
                const y = -0.42 + i * 0.28
                const bay = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.06), matte('#334155'))
                bay.position.set(0, y, 0.35)
                group.add(bay)

                const intensity = uniform(i % 2 === 0 ? 1.8 : 0.4)
                const isEmerald = i % 2 === 1
                const ledColor = isEmerald ? vec3(0.0, 0.87, 0.52) : vec3(0.13, 0.83, 0.93)
                const led = new THREE.Mesh(
                    new THREE.BoxGeometry(0.26, 0.06, 0.04),
                    new THREE.MeshBasicNodeMaterial({ colorNode: ledColor.mul(intensity) })
                )
                led.position.set(0.14, y, 0.39)
                group.add(led)
                this.serverLeds.push({ intensity, phase: i * 1.4 })
            }
        }
        else if(id === 'cv')
        {
            // Sculpted dossier/document monolith with ruled header & amber spine
            const doc = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.28, 0.22), matte('#F3EEE8'))
            doc.castShadow = true
            doc.receiveShadow = true
            group.add(doc)

            const spine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 0.26), glow(0.96, 0.62, 0.04, 1.35))
            spine.position.set(-0.44, 0, 0)
            group.add(spine)

            const ruleMat = matte('#334155')
            for(let i = 0; i < 4; i++)
            {
                const width = i === 0 ? 0.56 : 0.48
                const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, 0.05), i === 0 ? matte('#E03E4E') : ruleMat)
                bar.position.set(0.06, 0.34 - i * 0.22, 0.12)
                group.add(bar)
            }
        }

        return group
    }

    setPedestals()
    {
        const pedestals = [
            {
                id: 'email',
                label: 'Email',
                subtitle: 'me@pavan-sankiliraj.cv',
                accent: '#E8799B',
                accentVec: vec3(0.91, 0.47, 0.61),
                onTrigger: () =>
                {
                    if(window.parent !== window)
                        window.parent.postMessage({ type: 'folio-open-contact', target: 'email' }, window.location.origin)
                    else
                        window.location.href = 'mailto:me@pavan-sankiliraj.cv'
                },
            },
            {
                id: 'message',
                label: 'Message',
                subtitle: 'Direct Uplink Form',
                accent: '#38BDF8',
                accentVec: vec3(0.22, 0.74, 0.97),
                onTrigger: () =>
                {
                    if(window.parent !== window)
                        window.parent.postMessage({ type: 'folio-open-contact', target: 'message' }, window.location.origin)
                },
            },
            {
                id: 'github',
                label: 'GitHub',
                subtitle: '@Astral-mk4u48',
                accent: '#F3EEE8',
                accentVec: vec3(0.95, 0.93, 0.91),
                onTrigger: () =>
                {
                    window.open('https://github.com/Astral-mk4u48', '_blank', 'noopener,noreferrer')
                    if(window.parent !== window)
                        window.parent.postMessage({ type: 'folio-toast', id: 'contact-github', title: 'GitHub', message: 'Opened @Astral-mk4u48' }, window.location.origin)
                },
            },
            {
                id: 'discord',
                label: 'Discord',
                subtitle: 'm4ku48 (copy)',
                accent: '#818CF8',
                accentVec: vec3(0.51, 0.55, 0.97),
                onTrigger: () =>
                {
                    if(window.parent !== window)
                        window.parent.postMessage({ type: 'folio-copy-discord', handle: 'm4ku48' }, window.location.origin)
                },
            },
            {
                id: 'server',
                label: 'astral-node',
                subtitle: 'Live Telemetry',
                accent: '#22D3EE',
                accentVec: vec3(0.13, 0.83, 0.93),
                onTrigger: () =>
                {
                    window.open('https://astral-node-telemetry.vercel.app', '_blank', 'noopener,noreferrer')
                    if(window.parent !== window)
                        window.parent.postMessage({ type: 'folio-toast', id: 'contact-server', title: 'astral-node', message: 'Opened live telemetry dashboard' }, window.location.origin)
                },
            },
            {
                id: 'cv',
                label: 'Editorial CV',
                subtitle: 'Return to /',
                accent: '#F59E0B',
                accentVec: vec3(0.96, 0.62, 0.04),
                onTrigger: () =>
                {
                    if(window.parent !== window)
                        window.parent.postMessage({ type: 'folio-exit-cv' }, window.location.origin)
                },
            },
        ]

        const stoneMat = new MeshDefaultMaterial({ colorNode: color('#252B3B'), hasWater: false })
        const capMat = new MeshDefaultMaterial({ colorNode: color('#374157'), hasWater: false })

        const arcRadius = 7.2
        const startAngle = Math.PI * 1.12
        const endAngle = Math.PI * 1.88

        pedestals.forEach((def, index) =>
        {
            const t = index / (pedestals.length - 1)
            const angle = startAngle + (endAngle - startAngle) * t
            const px = this.center.x + Math.cos(angle) * arcRadius
            const pz = this.center.z + Math.sin(angle) * arcRadius
            const faceAngle = Math.atan2(this.center.x - px, this.center.z - pz)

            const pedestalGroup = new THREE.Group()
            pedestalGroup.position.set(px, 0, pz)
            pedestalGroup.rotation.y = faceAngle

            // Stepped dark obsidian/slate pedestal plinth
            const plinthLow = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.24, 8), stoneMat)
            plinthLow.position.y = 0.12
            plinthLow.castShadow = true
            plinthLow.receiveShadow = true
            pedestalGroup.add(plinthLow)

            const plinthMid = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.96, 0.88, 8), stoneMat)
            plinthMid.position.y = 0.68
            plinthMid.castShadow = true
            plinthMid.receiveShadow = true
            pedestalGroup.add(plinthMid)

            const plinthCap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 8), capMat)
            plinthCap.position.y = 1.18
            plinthCap.castShadow = true
            plinthCap.receiveShadow = true
            pedestalGroup.add(plinthCap)

            // Subtle glowing accent ring around the cap
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.96, 0.045, 8, 24),
                new THREE.MeshBasicNodeMaterial({ colorNode: def.accentVec.mul(1.35) })
            )
            ring.rotation.x = Math.PI * 0.5
            ring.position.y = 1.25
            pedestalGroup.add(ring)

            // Floor trigger pad slightly in front of each pedestal
            const padRing = new THREE.Mesh(
                new THREE.RingGeometry(0.92, 1.16, 24),
                new THREE.MeshBasicNodeMaterial({ colorNode: def.accentVec.mul(1.2) })
            )
            padRing.rotation.x = -Math.PI * 0.5
            padRing.position.set(0, 0.09, 2.05)
            pedestalGroup.add(padRing)

            // Front plaque reading title + subtitle
            const labelTex = createLabelCanvasTexture(def.label, def.subtitle, def.accent)
            const plaque = new THREE.Mesh(
                new THREE.PlaneGeometry(1.56, 0.49),
                new THREE.MeshBasicNodeMaterial({ map: labelTex })
            )
            plaque.position.set(0, 0.72, 0.94)
            pedestalGroup.add(plaque)

            // Custom beveled low-poly 3D logo sculpture hovering above pedestal
            const sculpture = this.buildSculpture(def.id)
            const baseY = 2.28
            sculpture.position.set(0, baseY, 0)
            pedestalGroup.add(sculpture)
            this.sculptures.push({
                group: sculpture,
                baseY,
                phase: index * 1.1,
                rotSpeed: 0.45,
                bobAmp: 0.11,
            })

            // Add fixed collider for the plinth only (trigger pad stays drivable)
            this.game.objects.add(
                { model: pedestalGroup, updateMaterials: false, castShadow: true, receiveShadow: true },
                {
                    type: 'fixed',
                    position: new THREE.Vector3(px, 0, pz),
                    rotation: pedestalGroup.quaternion.clone(),
                    colliders: [
                        { shape: 'cylinder', parameters: [ 0.65, 1.0 ], position: { x: 0, y: 0.65, z: 0 } }
                    ]
                }
            )
            this.objects.hideable.push(pedestalGroup)

            const fireAction = () =>
            {
                this.game.achievements.setProgress('contactInteract', 1)
                def.onTrigger()
            }

            // Drive-on trigger point placed on the glowing floor pad
            const triggerWorld = new THREE.Vector3(
                px + Math.sin(faceAngle) * 2.05,
                1.0,
                pz + Math.cos(faceAngle) * 2.05
            )
            this.game.interactivePoints.create(
                triggerWorld,
                def.label,
                index < 3 ? InteractivePoints.ALIGN_LEFT : InteractivePoints.ALIGN_RIGHT,
                InteractivePoints.STATE_CONCEALED,
                fireAction,
                () => { this.game.inputs.interactiveButtons.addItems(['interact']) },
                () => { this.game.inputs.interactiveButtons.removeItems(['interact']) },
                () => { this.game.inputs.interactiveButtons.removeItems(['interact']) }
            )

            // Direct mouse click/hover support on each 3D sculpture
            const hoverWorld = new THREE.Vector3(px, baseY, pz)
            this.game.rayCursor.addIntersect({
                active: true,
                shape: new THREE.Sphere(hoverWorld, 1.35),
                onClick: fireAction,
                onEnter: () =>
                {
                    sculpture.scale.setScalar(1.14)
                },
                onLeave: () =>
                {
                    sculpture.scale.setScalar(1.0)
                },
            })
        })
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'social')
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-zone-enter', zone: 'social' }, window.location.origin)
        })
    }

    update()
    {
        const t = this.game.ticker.elapsed
        const dt = this.game.ticker.deltaScaled

        for(const item of this.sculptures)
        {
            item.group.position.y = item.baseY + Math.sin(t * 1.9 + item.phase) * item.bobAmp
            item.group.rotation.y += dt * item.rotSpeed
        }

        for(const led of this.serverLeds)
        {
            led.intensity.value = Math.sin(t * 3.1 + led.phase) > 0.05 ? 2.1 : 0.3
        }
    }
}
