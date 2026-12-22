import * as THREE from 'three/webgpu'
import { Game } from '../../Game.js'
import { InteractivePoints } from '../../InteractivePoints.js'
import { clamp, lerp, remapClamp } from '../../utilities/maths.js'
import gsap from 'gsap'
import { color, float, Fn, instancedBufferAttribute, instanceIndex, max, min, mix, positionGeometry, sin, step, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
import { InstancedGroup } from '../../InstancedGroup.js'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'
import { cloneStyledModel } from '../../CustomModelStyle.js'
import { Area } from './Area.js'

// 100% dry flat concrete plaza well east of the racetrack guardrail (East -> West run-up along z = 60.6)
const PROVING_GROUNDS = {
    corridorZ: 60.6,
    speedTrapX: 15.0,
    rampX: 8.5,
    stackX: 0.8,
    resetPad: { x: 19.2, z: 63.1 },
    halfSpanZ: 2.65,
}

export class BowlingArea extends Area
{
    constructor(model)
    {
        super(model)

        // Debug
        if(this.game.debug.active)
        {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: '🎯 Proving Grounds',
                expanded: false,
            })
        }
        this.won = false
        this.wonTime = 0

        this.setSounds()
        this.setPins()
        this.setBall()
        this.setRestart()
        this.setScreen()
        this.setBumpers()
        this.setJukebox()
        this.setProvingGrounds()
        this.purgeOrphanedClutter()
        this.setAchievement()
    }

    setSounds()
    {
        this.sounds = {}

        this.sounds.pin = this.game.audio.register({
            path: 'sounds/hits/pins/ComedyCrash 6115_16_4.mp3',
            autoplay: false,
            volume: 0.5,
            antiSpam: 0.05,
            positions: new THREE.Vector3(),
            distanceFade: 35,
            onPlay: (item, force, position) =>
            {
                item.positions[0].copy(position)
                const forceRemaped = remapClamp(force, 3, 10, 0, 1)
                item.volume = forceRemaped * 0.5
                item.rate = 1.2 - forceRemaped * 0.2
            }
        })

        this.sounds.rolling = this.game.audio.register({
            path: 'sounds/rolling/06290 medium ball rolling lp.mp3',
            autoplay: true,
            loop: true,
            volume: 0.5,
            rate: 0.8,
            positions: new THREE.Vector3(),
            distanceFade: 25,
            onPlaying: (item) =>
            {
                item.positions[0].copy(this.ball.position)
                item.volume = remapClamp(this.ball.speed, 0, 5, 0, 0.6)
            }
        })
    }

    setPins()
    {
        this.pins = {}
        this.pins.items = []
        this.pins.allSleeping = true
        this.pins.boundingUpdateTime = 0
        
        // References
        const references = InstancedGroup.getReferencesFromChildren(this.references.items.get('pinPositions')[0].children)

        // Instances
        const basePin = this.references.items.get('pinPhysicalDynamic')[0]
        basePin.castShadow = true
        basePin.receiveShadow = true
        basePin.position.set(0, 0, 0)
        basePin.rotation.set(0, 0, 0)

        // Update materials 
        this.game.materials.updateObject(basePin)
        
        const descriptions = this.game.objects.getFromModel(basePin, {}, {}) // To extract colliders

        let i = 0
        for(const reference of references)
        {
            const pin = {}
            pin.index = i
            pin.isDown = false
            pin.isSleeping = true
            pin.group = reference

            // Object with physics linked to reference
            pin.object = this.game.objects.add(
                {
                    model: reference,
                    updateMaterials: false,
                    parent: null,
                },
                {
                    type: 'dynamic',
                    position: reference.position,
                    rotation: reference.quaternion,
                    friction: 0.5,
                    resitution: 0.5,
                    linearDamping: 0.1,
                    angularDamping: 0.5,
                    sleeping: true,
                    colliders: descriptions[1].colliders,
                    waterGravityMultiplier: - 1,
                    mass: 0.02,
                    contactThreshold: 5,
                    onCollision: (force, position) =>
                    {
                        this.sounds.pin.play(force, position)
                    }
                },
            )

            pin.body = pin.object.physical.body
            pin.basePosition = pin.group.position.clone()
            pin.baseRotation = pin.group.quaternion.clone()

            // pin.body.setLinearDamping(0.2)
            // pin.body.setAngularDamping(0.2)

            this.pins.items.push(pin)

            i++
        }


        // this.game.objects.add(
        //     {
        //         model: basePin,
        //         parent: null
        //     },
        //     null
        // )
        // basePin.removeFromParent()

        this.pins.instancedGroup = new InstancedGroup(references, basePin)

        // Reset
        this.pins.reset = () =>
        {
            for(const pin of this.pins.items)
            {
                pin.isDown = false
                
                pin.body.setTranslation(pin.basePosition)
                pin.body.setRotation(pin.baseRotation)
                pin.body.resetForces()
                pin.body.resetTorques()
                pin.body.setLinvel({ x: 0, y: 0, z: 0 })
                pin.body.setAngvel({ x: 0, y: 0, z: 0 })
                // pin.body.setEnabled(true)
                this.game.ticker.wait(2, () =>
                {
                    pin.body.sleep()
                })
            }
        }
    }

    setBall()
    {
        const baseBall = this.references.items.get('ball')[0]

        this.ball = {}
        this.ball.isSleeping = true
        this.ball.body = baseBall.userData.object.physical.body
        this.ball.basePosition = baseBall.position.clone()
        this.ball.position = new THREE.Vector3().copy(this.ball.body.translation())
        this.ball.speed = 0
        // this.ball.basePosition.y += 1

        this.ball.reset = () =>
        {
            this.ball.body.setTranslation(this.ball.basePosition)
            this.ball.body.resetForces()
            this.ball.body.resetTorques()
            this.ball.body.setLinvel({ x: 0, y: 0, z: 0 })
            this.ball.body.setAngvel({ x: 0, y: 0, z: 0 })
            // this.ball.body.setEnabled(true)
            this.game.ticker.wait(2, () =>
            {
                this.ball.body.sleep()
            })
        }
    }

    restart()
    {
        this.won = false

        this.pins.reset()
        this.ball.reset()
        this.screen.reset()

        this.pins.instancedGroup.needsUpdate = true

        this.game.ticker.wait(1, () =>
        {
            this.restartInteractivePoint.hide()
        })

        // Sound
        const sound = this.game.audio.groups.get('click')
        if(sound)
            sound.play(true)
    }

    setRestart()
    {
        this.restartInteractivePoint = this.game.interactivePoints.create(
            this.references.items.get('restartInteractivePoint')[0].position,
            'Restart',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_HIDDEN,
            () =>
            {
                this.restart()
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

    setScreen()
    {
        this.screen = {}
        this.screen.group = this.references.items.get('screen')[0]
        this.screen.object = this.screen.group.userData.object
        this.screen.x = this.screen.group.position.x
        // Move bowling scoreboard to the south side of the bowling lane so it never blocks Proving Grounds
        this.screen.z = 72.6
        this.screen.group.position.z = this.screen.z
        if(this.screen.object?.physical?.initialState?.position)
            this.screen.object.physical.initialState.position.z = this.screen.z
        if(this.screen.object?.physical?.body)
        {
            this.screen.object.physical.body.setNextKinematicTranslation({
                x: this.screen.x,
                y: 0.5,
                z: this.screen.z,
            })
        }
        this.screen.max = this.screen.group.position.x
        this.screen.min = this.screen.max - (28.2 - 3.81)
        this.screen.discsMesh = this.references.items.get('discs')[0]
        this.screen.crossesMesh = this.references.items.get('crosses')[0]

        const data = new Uint8Array(10)
        this.dataTexture = new THREE.DataTexture(
            data,
            10,
            1,
            THREE.RedFormat,
            THREE.UnsignedByteType,
            THREE.UVMapping,
            THREE.ClampToEdgeWrapping,
            THREE.ClampToEdgeWrapping,
            THREE.NearestFilter,
            THREE.NearestFilter
        )
        this.dataTexture.needsUpdate = true

        // Offset position according to data texture
        const offsetPosition = Fn(([threshold]) =>
        {
            const active = step(texture(this.dataTexture, uv()).r.sub(threshold).abs(), 0.1)
            
            const newPosition = positionGeometry.toVar()
            newPosition.z.subAssign(active.oneMinus().mul(0.1))
            return newPosition
        })

        // Discs material
        const discsColor = uniform(color('#ffffff'))
        const discsStrength = uniform(2)
        const discsMaterial = new THREE.MeshBasicNodeMaterial()
        discsMaterial.outputNode = vec4(discsColor.mul(discsStrength), 1)
        discsMaterial.positionNode = offsetPosition(float(0))

        // Crosses material
        const crossesColor = uniform(color('#ff2b11')) // #b6ff11
        const crossesStrength = uniform(6)
        const crossesMaterial = new THREE.MeshBasicNodeMaterial()
        crossesMaterial.outputNode = vec4(crossesColor.mul(crossesStrength), 1)
        crossesMaterial.positionNode = offsetPosition(0.5)

        // Update materials
        this.screen.discsMesh.material = discsMaterial
        this.screen.crossesMesh.material = crossesMaterial

        // Strike label
        this.screen.labelStrike = this.references.items.get('labelStrike')[0]

        {
            const material = new THREE.MeshBasicNodeMaterial()
            const labelTexture = this.screen.labelStrike.material.map
            material.outputNode = Fn(() =>
            {
                texture(labelTexture).r.lessThan(0.5).discard()
                return vec4(vec3(2), 1)
            })()
            this.screen.labelStrike.material = material
            this.screen.labelStrike.visible = false
        }

        // Reset
        this.screen.reset = () =>
        {
            for(const pin of this.pins.items)
            {
                this.dataTexture.source.data.data[pin.index] = 0
                this.dataTexture.needsUpdate = true
            }
        }

        // Debug
        if(this.game.debug.active)
        {
            const debugPanel = this.debugPanel.addFolder({
                title: 'Screen',
                expanded: false,
            })
            this.game.debug.addThreeColorBinding(debugPanel, discsColor.value, 'discsColor')
            debugPanel.addBinding(discsStrength, 'value', { label: 'discsStrength', min: 0, max: 10, step: 0.001 })
            this.game.debug.addThreeColorBinding(debugPanel, crossesColor.value, 'crossesColor')
            debugPanel.addBinding(crossesStrength, 'value', { label: 'crossesStrength', min: 0, max: 10, step: 0.001 })
        }
    }

    setBumpers()
    {
        this.bumpers = {}
        this.bumpers.mesh = this.references.items.get('bumpers')[0]
        this.bumpers.object = this.bumpers.mesh.userData.object
        this.bumpers.progress = 0
        this.bumpers.active = false
        this.bumpers.height = Math.abs(this.bumpers.mesh.position.y)

        // Body
        this.bumpers.object.physical.body.collider(0).setRestitution(1)
        this.bumpers.object.physical.body.collider(0).setFriction(0)
        this.bumpers.object.physical.body.collider(1).setRestitution(1)
        this.bumpers.object.physical.body.collider(1).setFriction(0)

        // Toggle
        this.bumpers.toggle = () =>
        {
            this.bumpers.active = !this.bumpers.active

            const progress = this.bumpers.active ? 1 : 0
            gsap.to(
                this.bumpers,
                {
                    progress: progress,
                    duration: 1,
                    overwrite: true,
                    onUpdate: () =>
                    {
                        this.bumpers.object.physical.body.setNextKinematicTranslation({
                            x: this.bumpers.mesh.position.x,
                            y: - (1 - this.bumpers.progress) * this.bumpers.height,
                            z: this.bumpers.mesh.position.z,
                        })
                        this.bumpers.object.needsUpdate = true
                    },
                }
            )

            this.game.player.sounds.suspensions.play()
        }

        // Interactive point
        this.game.interactivePoints.create(
            this.references.items.get('bumpersInteractivePoint')[0].position,
            'Bumpers',
            InteractivePoints.ALIGN_LEFT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.bumpers.toggle()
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

    setJukebox()
    {
        const count = 8

        // Notes > Base position
        const positionsArray = new Float32Array(count * 3)
        for(let i = 0; i < count; i++)
        {
            const i3 = i * 3
            positionsArray[i3 + 0] = (Math.random() - 0.5) * 1
            positionsArray[i3 + 1] = (Math.random() - 0.5) * 1
            positionsArray[i3 + 2] = (Math.random() - 0.5) * 1
        }

        const positionAttribute = new THREE.InstancedBufferAttribute(positionsArray, 3)

        // Notes > Material
        const progress = this.game.ticker.elapsedScaledUniform.mul(0.2).add(instanceIndex.toFloat().div(count)).fract().toVarying()
        const notesColor = uniform(color('#ff994d'))
        const notesStrength = uniform(3.5)

        const outputNode = Fn(() =>
        {
            const baseUv = vec2(uv().x, uv().y.oneMinus())
            const noteMask = texture(this.game.resources.jukeboxMusicNotes, baseUv).r
            return vec4(notesColor.mul(notesStrength), noteMask)
        })()

        const positionNode = Fn(() =>
        {
            const newPosition = instancedBufferAttribute(positionAttribute).toVar()

            newPosition.z.addAssign(progress.oneMinus().pow(3).oneMinus())
            newPosition.y.addAssign(progress)
            return newPosition
        })()

        const rotationNode = Fn(() =>
        {
            return sin(this.game.ticker.elapsedScaledUniform.mul(4).add(instanceIndex.toFloat())).add(1).mul(0.5).pow(2).oneMinus()
        })()
        
        const scaleNode = Fn(() =>
        {
            return progress.sub(0.5).abs().mul(2).oneMinus().mul(3).min(1)
        })()

        const material = new THREE.PointsNodeMaterial({
            outputNode: outputNode,
            // outputNode: vec4(vec3(2), 1),
            // opacityNode: float(0.2),
            positionNode: positionNode,
            rotationNode: rotationNode,
            scaleNode: scaleNode,
            // sizeNode: float(0.5),
            size: 1.5, // in pixels units
            // vertexColors: true,
            sizeAttenuation: true,
            alphaToCoverage: true,
        })

        // Notes > Mesh
        const points = new THREE.Sprite(material)
        points.count = count
        points.position.y = 1
        points.position.z = 0.5
        this.references.items.get('jukebox')[0].add(points)

        // Interactive point
        this.game.interactivePoints.create(
            this.references.items.get('jukeboxInteractivePoint')[0].position,
            'Astral Jukebox',
            InteractivePoints.ALIGN_LEFT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                if(window.parent !== window)
                {
                    window.parent.postMessage({ type: 'folio-open-jukebox' }, window.location.origin)
                    return
                }

                if(this.game.audio.mute.active)
                    this.game.audio.mute.deactivate()

                this.game.audio.playlist.next()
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

        // Debug
        if(this.game.debug.active)
        {
            const debugPanel = this.debugPanel.addFolder({
                title: 'Jukebox',
                expanded: false,
            })
            this.game.debug.addThreeColorBinding(debugPanel, notesColor.value, 'notesColor')
            debugPanel.addBinding(notesStrength, 'value', { label: 'notesStrength', min: 0, max: 10, step: 0.001 })
        }
    }

    createPoleLightClone(bodyColor, glassColor)
    {
        const scene = this.game.resources.poleLightsModel?.scene
        const source = scene?.children?.find((child) => child.children?.length >= 2)
        if(!source)
            return null

        const group = new THREE.Group()
        const bodyMat = new MeshDefaultMaterial({
            colorNode: color(bodyColor),
            hasCoreShadows: true,
            hasDropShadows: true,
            hasLightBounce: true,
            hasFog: true,
            hasWater: false,
        })
        const glassMat = new THREE.MeshBasicNodeMaterial({
            color: new THREE.Color(glassColor),
        })

        for(const child of source.children)
        {
            if(!child.isMesh)
                continue
            const mesh = child.clone()
            mesh.visible = true
            mesh.castShadow = child.name.startsWith('body')
            mesh.receiveShadow = child.name.startsWith('body')
            mesh.material = child.name.startsWith('glass') ? glassMat : bodyMat
            group.add(mesh)
        }

        // Offset so y=0 sits flush at the bottom of the pillar.
        group.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(group)
        if(Number.isFinite(box.min.y))
        {
            for(const child of group.children)
                child.position.y -= box.min.y
        }

        return { group, glassMat }
    }

    purgeOrphanedClutter()
    {
        // Remove orphaned couches, tables & sauce bottles near the water edge
        const clutterTokens = [ 'couch', 'table', 'sauce' ]
        for(const obj of this.objects.items)
        {
            const visual = obj.visual?.object3D
            const lower = (visual?.name || '').toLowerCase()
            if(clutterTokens.some((tok) => lower.includes(tok)))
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

    buildWedgeCollider(width, height, depth)
    {
        // Smooth fixed wedge oriented with low entry lip at +Z (South) rising to +Y at -Z (North)
        const hw = width * 0.5
        const hd = depth * 0.5
        const positions = new Float32Array([
            // Back top edge (-Z, high)
            -hw, height, -hd,   // 0
             hw, height, -hd,   // 1
            // Front low lip (+Z, flush at y=0)
            -hw, 0,      hd,    // 2
             hw, 0,      hd,    // 3
            // Back bottom edge (-Z, y=0)
            -hw, 0,      -hd,   // 4
             hw, 0,      -hd,   // 5
        ])
        const indices = new Uint32Array([
            // Slope face
            0, 2, 1,  1, 2, 3,
            // Back face
            0, 1, 4,  1, 5, 4,
            // Left face
            0, 4, 2,
            // Right face
            1, 3, 5,
            // Bottom face
            2, 4, 3,  3, 4, 5,
        ])
        return { positions, indices }
    }

    setProvingGrounds()
    {
        this.provingGrounds = {
            group: new THREE.Group(),
            bricks: [],
            airtime: 0,
            lastAirtimeToast: -10,
            lastSpeedToast: -10,
            previousPlayerX: null,
            speedBeamMat: null,
        }
        this.provingGrounds.group.name = 'astralProvingGrounds'
        this.game.scene.add(this.provingGrounds.group)

        const { corridorZ, speedTrapX, rampX, stackX, resetPad } = PROVING_GROUNDS
        // Explicit dry flat concrete plane (avoid constructor raycasts hitting ghost clutter colliders)
        const groundY = 0
        const flagScene = this.game.resources.customFlagModel?.scene

        // 1) Stunt ramp — smooth drivable wedge facing East (+X low lip) -> West (-X launch lip)
        const rampW = 4.6
        const rampH = 1.55
        const rampD = 5.6
        const { positions: wedgePos, indices: wedgeIdx } = this.buildWedgeCollider(rampW, rampH, rampD)
        // Rotate geometry +PI/2 around Y so +Z low entry faces +X (East) and -Z launch faces -X (West)
        const rampGeo = new THREE.BufferGeometry()
        rampGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wedgePos), 3))
        rampGeo.setIndex(new THREE.BufferAttribute(new Uint32Array(wedgeIdx), 1))
        rampGeo.rotateY(Math.PI * 0.5)
        rampGeo.computeVertexNormals()

        const rampPosAttr = rampGeo.attributes.position
        const rotPos = new Float32Array(rampPosAttr.array)
        const rotIdx = new Uint32Array(rampGeo.index.array)

        const rampContainer = new THREE.Group()
        const rampDeck = new THREE.Mesh(
            rampGeo,
            new MeshDefaultMaterial({
                colorNode: color('#2A3142'),
                hasCoreShadows: true,
                hasDropShadows: true,
                hasLightBounce: true,
                hasFog: true,
                hasWater: false,
            })
        )
        rampDeck.castShadow = true
        rampDeck.receiveShadow = true
        rampContainer.add(rampDeck)

        // Subtle crimson beveled edge rails matching the exact wedge slope 1:1
        const slopeLen = Math.hypot(rampD, rampH)
        const slopeAngle = Math.atan2(rampH, rampD)
        const railMat = new MeshDefaultMaterial({
            colorNode: color('#C93B4B'),
            hasCoreShadows: true,
            hasDropShadows: true,
            hasLightBounce: true,
            hasFog: true,
            hasWater: false,
        })
        const railGeo = new THREE.BoxGeometry(slopeLen, 0.12, 0.14)
        for(const side of [ -1, 1 ])
        {
            const rail = new THREE.Mesh(railGeo, railMat)
            rail.position.set(0, rampH * 0.5 + 0.04, side * (rampW * 0.5 - 0.05))
            rail.rotation.z = -slopeAngle
            rail.castShadow = true
            rail.receiveShadow = true
            rampContainer.add(rail)
        }

        this.game.objects.add(
            { model: rampContainer, updateMaterials: false, castShadow: true, receiveShadow: true },
            {
                type: 'fixed',
                position: { x: rampX, y: groundY, z: corridorZ },
                friction: 0.65,
                colliders: [
                    { shape: 'trimesh', parameters: [ rotPos, rotIdx ], category: 'floor', friction: 0.65 },
                ],
            }
        )

        // Clean Launch Arch at west launch lip: 2 back posts + ONLY ONE horizontal Rose Dusk crossbar (NO diagonal beams!)
        const archX = rampX - rampD * 0.5
        const postMat = new MeshDefaultMaterial({ colorNode: color('#252B3B'), hasWater: false })
        const archPostGeo = new THREE.BoxGeometry(0.28, 3.3, 0.28)
        for(const side of [ -1, 1 ])
        {
            const post = new THREE.Mesh(archPostGeo, postMat)
            post.position.set(archX, groundY + 1.65, corridorZ + side * 2.45)
            post.castShadow = true
            post.receiveShadow = true
            this.provingGrounds.group.add(post)

            if(flagScene)
            {
                const capFlag = cloneStyledModel(flagScene, {
                    primaryColor: '#252B3B',
                    accentColor: '#E8799B',
                    targetHeight: 1.05,
                })
                if(capFlag)
                {
                    capFlag.position.set(archX, groundY + 3.28, corridorZ + side * 2.45)
                    this.provingGrounds.group.add(capFlag)
                }
            }
        }
        const archBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.16, 5.18),
            new THREE.MeshBasicNodeMaterial({ color: new THREE.Color('#E8799B') })
        )
        archBar.position.set(archX, groundY + 3.25, corridorZ)
        this.provingGrounds.group.add(archBar)

        // 2) Speed-trap sensor gate: 2 outer-edge posts + ONLY ONE crisp horizontal cyan laser beam at bumper height (y = 1.05)
        const gatePostGeo = new THREE.BoxGeometry(0.24, 1.85, 0.24)
        for(const side of [ -1, 1 ])
        {
            const post = new THREE.Mesh(gatePostGeo, postMat)
            post.position.set(speedTrapX, groundY + 0.925, corridorZ + side * 2.65)
            post.castShadow = true
            this.provingGrounds.group.add(post)

            if(flagScene)
            {
                const flag = cloneStyledModel(flagScene, {
                    primaryColor: '#252B3B',
                    accentColor: '#22D3EE',
                    targetHeight: 0.9,
                })
                if(flag)
                {
                    flag.position.set(speedTrapX, groundY + 1.82, corridorZ + side * 2.65)
                    this.provingGrounds.group.add(flag)
                }
            }
        }
        const beamMat = new THREE.MeshBasicNodeMaterial({
            color: new THREE.Color('#22D3EE'),
            transparent: true,
            opacity: 0.82,
        })
        this.provingGrounds.speedBeamMat = beamMat
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 5.15), beamMat)
        beam.position.set(speedTrapX, groundY + 1.05, corridorZ)
        this.provingGrounds.group.add(beam)

        // 3) Smashable 4-3-2-1 pyramid using styled CC0 tech-crate.glb blocks aligned along Z
        const crateScene = this.game.resources.customCrateModel?.scene
        const fallbackBrickGeo = this.game.resources.bricksModel?.scene?.children?.find((c) => c.isMesh)?.geometry
        const crateW = 1.05
        const crateH = 0.8
        const crateD = 1.05
        const spacingZ = 1.22
        const layerH = 0.805

        const rows = [ 4, 3, 2, 1 ]
        for(let r = 0; r < rows.length; r++)
        {
            const count = rows[r]
            const y = groundY + crateH * 0.5 + r * layerH
            const startZ = corridorZ - ((count - 1) * spacingZ) * 0.5
            for(let c = 0; c < count; c++)
            {
                const z = startZ + c * spacingZ
                const primary = (r + c) % 2 === 0 ? '#323A4C' : '#B8293D'
                const accent = (r + c) % 2 === 0 ? '#E8799B' : '#252B3B'

                let visualObj
                if(crateScene)
                {
                    visualObj = cloneStyledModel(crateScene, {
                        primaryColor: primary,
                        accentColor: accent,
                        targetWidth: crateW,
                        targetHeight: crateH,
                        targetDepth: crateD,
                    })
                    visualObj.children[0].position.y -= crateH * 0.5
                }
                else
                {
                    visualObj = new THREE.Mesh(
                        fallbackBrickGeo || new THREE.BoxGeometry(crateW, crateH, crateD),
                        new MeshDefaultMaterial({ colorNode: color(primary), hasWater: false })
                    )
                    visualObj.castShadow = true
                    visualObj.receiveShadow = true
                }

                const brickObj = this.game.objects.add(
                    { model: visualObj, updateMaterials: false, castShadow: true, receiveShadow: true },
                    {
                        type: 'dynamic',
                        position: { x: stackX, y, z },
                        friction: 0.65,
                        restitution: 0.15,
                        mass: 0.04,
                        sleeping: false,
                        colliders: [
                            { shape: 'cuboid', parameters: [ crateW * 0.5, crateH * 0.5, crateD * 0.5 ], category: 'object' },
                        ],
                        waterGravityMultiplier: -1,
                        contactThreshold: 12,
                        onCollision: (force, position) =>
                        {
                            this.game.audio.groups.get('hitBrick')?.playRandomNext(force, position)
                        },
                    }
                )
                this.provingGrounds.bricks.push(brickObj)
            }
        }

        // 4) Styled Reset Arena floor trigger pad
        const padGroup = new THREE.Group()
        padGroup.position.set(resetPad.x, groundY, resetPad.z)
        const padBase = new THREE.Mesh(
            new THREE.CylinderGeometry(1.45, 1.62, 0.08, 24),
            new MeshDefaultMaterial({
                colorNode: color('#232939'),
                hasCoreShadows: true,
                hasDropShadows: true,
                hasLightBounce: true,
                hasFog: true,
                hasWater: false,
            })
        )
        padBase.position.y = 0.04
        padBase.receiveShadow = true
        padGroup.add(padBase)

        const padRing = new THREE.Mesh(
            new THREE.RingGeometry(1.15, 1.35, 32),
            new THREE.MeshBasicNodeMaterial({
                color: new THREE.Color('#E8799B'),
                side: THREE.DoubleSide,
            })
        )
        padRing.rotation.x = -Math.PI * 0.5
        padRing.position.y = 0.09
        padGroup.add(padRing)
        this.provingGrounds.group.add(padGroup)

        this.resetArenaInteractivePoint = this.game.interactivePoints.create(
            new THREE.Vector3(resetPad.x, groundY + 1.5, resetPad.z),
            'Reset Arena',
            InteractivePoints.ALIGN_LEFT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.resetProvingGrounds()
            },
            () => { this.game.inputs.interactiveButtons.addItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) },
            () => { this.game.inputs.interactiveButtons.removeItems(['interact']) }
        )
    }

    resetProvingGrounds()
    {
        for(const brickObj of this.provingGrounds.bricks)
        {
            this.game.objects.resetObject(brickObj)
            const body = brickObj.physical?.body
            if(body)
            {
                body.setLinvel({ x: 0, y: 0, z: 0 }, true)
                body.setAngvel({ x: 0, y: 0, z: 0 }, true)
                body.wakeUp()
            }
        }

        this.game.world.explosiveCrates?.resetProvingGrounds?.()
        this.restart()

        if(window.parent !== window)
        {
            window.parent.postMessage({
                type: 'folio-toast',
                id: `arena-reset-${Date.now()}`,
                title: 'Arena Reset',
                message: 'Proving Grounds targets & TNT restored.',
            }, window.location.origin)
        }
    }

    updateProvingGrounds()
    {
        if(!this.provingGrounds || !this.game.player)
            return

        const pos = this.game.player.position
        const now = this.game.ticker.elapsed
        const delta = this.game.ticker.delta || 0.016
        const { corridorZ, speedTrapX, halfSpanZ } = PROVING_GROUNDS

        // 1) Speed-trap sensor gate pass-through detection (crossing x = 9.5)
        if(this.provingGrounds.previousPlayerX !== null)
        {
            const prevX = this.provingGrounds.previousPlayerX
            const crossed = (prevX > speedTrapX && pos.x <= speedTrapX) || (prevX < speedTrapX && pos.x >= speedTrapX)
            const inLane = Math.abs(pos.z - corridorZ) <= halfSpanZ
            if(crossed && inLane && now - this.provingGrounds.lastSpeedToast > 2.2)
            {
                this.provingGrounds.lastSpeedToast = now
                const vel = this.game.physicalVehicle?.chassis?.physical?.body?.linvel?.()
                const speedMs = vel ? Math.hypot(vel.x, vel.z) : 0
                const kmh = Math.max(12, Math.round(speedMs * 3.6))

                if(this.provingGrounds.speedBeamMat)
                {
                    this.provingGrounds.speedBeamMat.color.set('#FFFFFF')
                    gsap.to(this.provingGrounds.speedBeamMat.color, {
                        r: 0.133, g: 0.827, b: 0.933, duration: 0.45, overwrite: true,
                    })
                }

                if(window.parent !== window)
                {
                    window.parent.postMessage({
                        type: 'folio-toast',
                        id: `speed-trap-${Date.now()}`,
                        title: `SPEED TRAP // ${kmh} KM/H`,
                        message: kmh >= 55 ? 'Boost velocity clocked!' : 'Hit Shift for boost!',
                    }, window.location.origin)
                }
            }
        }
        this.provingGrounds.previousPlayerX = pos.x

        // 2) Ramp airtime callout inside dry Proving Grounds plaza bounds
        const inArena = pos.x >= -6 && pos.x <= 23 && pos.z >= 56 && pos.z <= 65
        if(inArena)
        {
            if(pos.y > 1.25)
            {
                this.provingGrounds.airtime += delta
            }
            else if(pos.y < 0.95)
            {
                if(this.provingGrounds.airtime >= 0.35 && now - this.provingGrounds.lastAirtimeToast > 2.0)
                {
                    this.provingGrounds.lastAirtimeToast = now
                    const airtimeLabel = this.provingGrounds.airtime.toFixed(2)
                    this.game.achievements?.setProgress('stuntDriver', 1)
                    if(window.parent !== window)
                    {
                        window.parent.postMessage({
                            type: 'folio-toast',
                            id: `airtime-${Date.now()}`,
                            title: `AIRTIME // ${airtimeLabel}s`,
                            message: 'Astral Proving Grounds launch!',
                        }, window.location.origin)
                    }
                }
                this.provingGrounds.airtime = 0
            }
        }
        else
        {
            this.provingGrounds.airtime = 0
        }
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'bowling')
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-zone-enter', zone: 'bowling' }, window.location.origin)
        })
    }

    update()
    {
        let showRestartInteractivePoint = false
        this.updateProvingGrounds()
        
        // Screen position
        const targetX = clamp(this.game.player.position.x, this.screen.min, this.screen.max)
        this.screen.x += (targetX - this.screen.x) * this.game.ticker.deltaScaled * 2

        const floatY = Math.sin(this.game.ticker.elapsedScaled * 0.3) * 0.5
        this.screen.object.physical.body.setNextKinematicTranslation({
            x: this.screen.x,
            y: 0.5 + floatY,
            z: this.screen.z
        })
        this.screen.object.needsUpdate = true

        // Screen strike label
        if(this.won)
            this.screen.labelStrike.visible = (this.game.ticker.elapsedScaled - this.wonTime) % 3 < 1.5
        else
            this.screen.labelStrike.visible = false

        // Pins > Update
        this.pins.allSleeping = true
        let pinStateChanged = false
        for(const pin of this.pins.items)
        {
            const pinUp = new THREE.Vector3(0, 1, 0)
            pinUp.applyQuaternion(pin.group.quaternion)
            const isDown = pinUp.y < 0.5

            // Wasn't down but is now down
            if(isDown && pin.isDown === false)
            {
                pin.isDown = isDown

                pinStateChanged = true
                
                this.dataTexture.source.data.data[pin.index] = pin.isDown ? 128 : 0
            }

            const isSleeping = pin.body.isSleeping()
            this.pins.allSleeping = this.pins.allSleeping && isSleeping 
            if(isSleeping !== pin.isSleeping)
            {
                pin.isSleeping = isSleeping

                if(!pin.isSleeping)
                    showRestartInteractivePoint = true
            }

            if(!isSleeping)
                pin.object.visual.object3D.needsUpdate = true
        }

        // Pins > Texture update if needed and won event
        if(pinStateChanged)
        {
            this.dataTexture.needsUpdate = true

            // Haven't won since reset
            if(!this.won)
            {
                const allDown = this.pins.items.reduce((accumulator, pin) => accumulator && pin.isDown, true)
                if(allDown)
                {
                    this.won = true
                    this.wonTime = this.game.ticker.elapsedScaled

                    if(this.game.world.confetti)
                    {
                        this.game.world.confetti.pop(this.game.player.position.clone())
                        this.game.world.confetti.pop(this.screen.group.position.clone().add(new THREE.Vector3(- 1, - 1, 0)))
                        this.game.world.confetti.pop(this.screen.group.position.clone().add(new THREE.Vector3(- 3.4, - 1, 0)))
                    }

                    this.game.achievements.sounds.achieve.play()

                    this.game.achievements.setProgress('strike', 1)
                }
            }
        }

        // Pins > Update bounding at a fixed rate
        if(this.game.ticker.elapsed > this.pins.boundingUpdateTime + 0.2)
        {
            this.pins.boundingUpdateTime = this.game.ticker.elapsed

            if(!this.pins.allSleeping)
                this.pins.instancedGroup.updateBoundings()
        }

        // Ball
        const ballIsSleeping = this.ball.body.isSleeping()
        if(ballIsSleeping !== this.ball.isSleeping)
        {
            this.ball.isSleeping = ballIsSleeping

            if(!this.ball.isSleeping)
                showRestartInteractivePoint = true
        }
        if(!ballIsSleeping)
        {
            const ballPosition = new THREE.Vector3().copy(this.ball.body.translation())
            const delta = ballPosition.clone().sub(this.ball.position)
            
            this.ball.position.copy(ballPosition)
            this.ball.speed = delta.length() / this.game.ticker.delta
        }
        else
        {
            this.ball.speed = 0
        }

        // Restart interactive point
        if(showRestartInteractivePoint && this.restartInteractivePoint.state === InteractivePoints.STATE_HIDDEN)
            this.restartInteractivePoint.show()

    }
}