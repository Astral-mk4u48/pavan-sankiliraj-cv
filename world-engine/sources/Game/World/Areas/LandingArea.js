import * as THREE from 'three/webgpu'
import { color, float, Fn, instancedArray, mix, normalWorld, positionGeometry, step, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
import { Inputs } from '../../Inputs/Inputs.js'
import { InteractivePoints } from '../../InteractivePoints.js'
import { Area } from './Area.js'
import gsap from 'gsap'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'
import { createBlockLetterGeometry, getBlockLetterMetrics } from '../../Geometries/BlockLetterGeometry.js'

export class LandingArea extends Area
{
    constructor(model)
    {
        super(model)

        this.localTime = uniform(0)

        this.setLetters()
        this.purgeOrphanedProps()
        this.setKiosk()
        this.setControls()
        this.setBonfire()
        this.setAchievement()
    }

    purgeOrphanedProps()
    {
        const tokens = [ 'gamepad', 'phone', 'controller' ]
        for(const obj of this.objects.items)
        {
            const visual = obj.visual?.object3D
            const lower = (visual?.name || '').toLowerCase()
            if(tokens.some((tok) => lower.includes(tok)))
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
    }

    setLetters()
    {
        const references = this.references.items.get('letters')
        const centroid = new THREE.Vector3(45.2, 0, 41.4)
        let baselineY = 0

        // Remove Bruno's original letter meshes and rigid bodies so they cannot respawn on reset.
        if(references && references.length > 0)
        {
            for(const reference of references)
            {
                const obj = reference.userData?.object
                const body = obj?.physical?.body
                if(body)
                {
                    try { this.game.physics.world.removeRigidBody(body) } catch { /* ignore */ }
                }

                if(obj?.physical)
                {
                    const physIdx = this.game.physics.physicals.indexOf(obj.physical)
                    if(physIdx !== -1)
                        this.game.physics.physicals.splice(physIdx, 1)
                    obj.physical.enabled = false
                }

                if(obj)
                {
                    for(const [ key, val ] of this.game.objects.list.entries())
                    {
                        if(val === obj)
                            this.game.objects.list.delete(key)
                    }
                }

                if(obj?.visual?.object3D)
                    obj.visual.object3D.removeFromParent()

                reference.visible = false
                reference.removeFromParent()
            }
        }

        // High-contrast beveled painted stone/enamel materials matching folio-2025 shading (no glowing slabs).
        const crimsonMaterial = new MeshDefaultMaterial({
            colorNode: color('#E03E4E'),
            hasWater: false
        })
        const alabasterMaterial = new MeshDefaultMaterial({
            colorNode: color('#F3EEE8'),
            hasWater: false
        })

        // Align rows along the original spawn clearing diagonal facing the default camera.
        const theta = Math.atan2(44.25 - 38.97, 49.70 - 38.38)
        const dirX = Math.cos(theta)
        const dirZ = -Math.sin(theta)
        const normX = Math.sin(theta)
        const normZ = Math.cos(theta)
        const rowQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), theta)

        const rows = [
            { text: 'PAVAN', height: 1.55, depth: 0.42, gap: 0.30, nOffset: -0.85, material: crimsonMaterial },
            { text: 'SANKILIRAJ', height: 1.12, depth: 0.34, gap: 0.22, nOffset: 0.75, material: alabasterMaterial },
        ]

        for(const row of rows)
        {
            const chars = row.text.split('')
            const widths = chars.map((ch) => getBlockLetterMetrics(ch, row.height).width)
            const totalWidth = widths.reduce((sum, w) => sum + w, 0) + row.gap * (chars.length - 1)
            let cursor = -totalWidth * 0.5

            for(let i = 0; i < chars.length; i++)
            {
                const ch = chars[i]
                const w = widths[i]
                const along = cursor + w * 0.5
                const posX = centroid.x + dirX * along + normX * row.nOffset
                const posY = baselineY + row.height * 0.5 + 0.03
                const posZ = centroid.z + dirZ * along + normZ * row.nOffset

                const group = new THREE.Group()
                const geometry = createBlockLetterGeometry(ch, row.height, row.depth)
                const mesh = new THREE.Mesh(geometry, row.material)
                mesh.castShadow = true
                mesh.receiveShadow = true
                group.add(mesh)

                group.position.set(posX, posY, posZ)
                group.quaternion.copy(rowQuat)

                const added = this.game.objects.add(
                    { model: group, updateMaterials: false, castShadow: true, receiveShadow: true },
                    {
                        type: 'dynamic',
                        position: new THREE.Vector3(posX, posY, posZ),
                        rotation: rowQuat.clone(),
                        friction: 0.65,
                        restitution: 0.05,
                        linearDamping: 0.4,
                        angularDamping: 0.4,
                        sleeping: true,
                        colliders: [
                            { shape: 'cuboid', parameters: [ w * 0.46, row.height * 0.49, row.depth * 0.48 ], mass: 0.65 }
                        ],
                        onCollision: (force, position) =>
                        {
                            this.game.audio.groups.get('hitBrick')?.playRandomNext(force, position)
                        }
                    }
                )

                if(added.physical?.colliders?.[0])
                {
                    added.physical.colliders[0].setActiveEvents(this.game.RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS)
                    added.physical.colliders[0].setContactForceEventThreshold(5)
                }

                cursor += w + row.gap
            }
        }
    }

    setKiosk()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('kioskInteractivePoint')[0].position,
            'Map',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.modals.open('map')
                // interactivePoint.hide()
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )

        // this.game.map.items.get('map').events.on('close', () =>
        // {
        //     interactivePoint.show()
        // })
    }

    setControls()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('controlsInteractivePoint')[0].position,
            'Controls',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.menu.open('controls')
                interactivePoint.hide()
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )

        // Menu instance
        const menuInstance = this.game.menu.items.get('controls')

        menuInstance.events.on('close', () =>
        {
            interactivePoint.show()
        })

        menuInstance.events.on('open', () =>
        {
            if(this.game.inputs.mode === Inputs.MODE_GAMEPAD)
                menuInstance.tabs.goTo('gamepad')
            else if(this.game.inputs.mode === Inputs.MODE_MOUSEKEYBOARD)
                menuInstance.tabs.goTo('mouse-keyboard')
            else if(this.game.inputs.mode === Inputs.MODE_TOUCH)
                menuInstance.tabs.goTo('touch')
        })
    }

    setBonfire()
    {
        const position = this.references.items.get('bonfireHashes')[0].position

        // Particles
        let particles = null
        {
            const emissiveMaterial = this.game.materials.getFromName('emissiveOrangeRadialGradient')
    
            const count = 30
            const elevation = uniform(5)
            const positions = new Float32Array(count * 3)
            const scales = new Float32Array(count)
    
    
            for(let i = 0; i < count; i++)
            {
                const i3 = i * 3
    
                const angle = Math.PI * 2 * Math.random()
                const radius = Math.pow(Math.random(), 1.5) * 1
                positions[i3 + 0] = Math.cos(angle) * radius
                positions[i3 + 1] = Math.random()
                positions[i3 + 2] = Math.sin(angle) * radius
    
                scales[i] = 0.02 + Math.random() * 0.06
            }
            
            const positionAttribute = instancedArray(positions, 'vec3').toAttribute()
            const scaleAttribute = instancedArray(scales, 'float').toAttribute()
    
            const material = new THREE.SpriteNodeMaterial()
            material.outputNode = emissiveMaterial.outputNode
    
            const progress = float(0).toVar()
    
            material.positionNode = Fn(() =>
            {
                const newPosition = positionAttribute.toVar()
                progress.assign(newPosition.y.add(this.localTime.mul(newPosition.y)).fract())
    
                newPosition.y.assign(progress.mul(elevation))
                newPosition.xz.addAssign(this.game.wind.direction.mul(progress))
    
                const progressHide = step(0.8, progress).mul(100)
                newPosition.y.addAssign(progressHide)
                
                return newPosition
            })()
            material.scaleNode = Fn(() =>
            {
                const progressScale = progress.remapClamp(0.5, 1, 1, 0)
                return scaleAttribute.mul(progressScale)
            })()
    
            const geometry = new THREE.CircleGeometry(0.5, 8)
    
            particles = new THREE.Mesh(geometry, material)
            particles.visible = false
            particles.position.copy(position)
            particles.count = count
            this.game.scene.add(particles)
        }

        // Hashes
        {
            const alphaNode = Fn(() =>
            {
                const baseUv = uv(1)
                const distanceToCenter = baseUv.sub(0.5).length()
    
                const voronoi = texture(
                    this.game.noises.voronoi,
                    baseUv
                ).g
    
                voronoi.subAssign(distanceToCenter.remap(0, 0.5, 0.3, 0))
    
                return voronoi
            })()
    
            const material = new MeshDefaultMaterial({
                colorNode: color(0x6F6A87),
                alphaNode: alphaNode,
                hasWater: false,
                hasLightBounce: false
            })
    
            const mesh = this.references.items.get('bonfireHashes')[0]
            mesh.material = material
        }

        // Burn
        const burn = this.references.items.get('bonfireBurn')[0]
        burn.visible = false

        // Interactive point
        this.game.interactivePoints.create(
            this.references.items.get('bonfireInteractivePoint')[0].position,
            'Res(e)t',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.reset()

                gsap.delayedCall(2, () =>
                {
                    // Bonfire
                    particles.visible = true
                    burn.visible = true
                    this.game.ticker.wait(2, () =>
                    {
                        particles.geometry.boundingSphere.center.y = 2
                        particles.geometry.boundingSphere.radius = 2
                    })

                    // Sound
                    this.game.audio.groups.get('campfire').items[0].positions.push(position)
                })
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'landing')
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-zone-enter', zone: 'landing' }, window.location.origin)
        })
        this.events.on('boundingOut', () =>
        {
            this.game.achievements.setProgress('landingLeave', 1)
        })
    }

    update()
    {
        this.localTime.value += this.game.ticker.deltaScaled * 0.1
    }
}