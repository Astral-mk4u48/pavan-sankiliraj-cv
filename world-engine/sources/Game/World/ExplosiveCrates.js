import * as THREE from 'three/webgpu'
import gsap from 'gsap'
import { Game } from '../Game.js'
import { InstancedGroup } from '../InstancedGroup.js'

// Two 3-crate TNT clusters flanking the 100% dry concrete Proving Grounds landing zone (z = 60.6)
const PROVING_GROUNDS_TNT_POSITIONS = [
    { x: -2.2,  y: 0.5,  z: 58.6, rotY: 0.08 },
    { x: -3.35, y: 0.5,  z: 58.6, rotY: -0.05 },
    { x: -2.78, y: 1.50, z: 58.6, rotY: 0.03 },
    { x: -2.2,  y: 0.5,  z: 62.6, rotY: -0.07 },
    { x: -3.35, y: 0.5,  z: 62.6, rotY: 0.06 },
    { x: -2.78, y: 1.50, z: 62.6, rotY: -0.04 },
]

export class ExplosiveCrates
{
    constructor()
    {
        this.game = Game.getInstance()

        // Base and references
        const [ base, references ] = InstancedGroup.getBaseAndReferencesFromInstances(this.game.resources.explosiveCratesModel.scene.children)
        this.references = references

        // Append extra Proving Grounds TNT crates before creating InstancedGroup so instance count matches.
        this.provingGroundsStartIndex = this.references.length
        for(const spec of PROVING_GROUNDS_TNT_POSITIONS)
        {
            const ref = new THREE.Object3D()
            ref.position.set(spec.x, spec.y, spec.z)
            ref.rotation.y = spec.rotY || 0
            ref.updateMatrix()
            this.references.push(ref)
        }
        
        // Setup base
        base.castShadow = true
        base.receiveShadow = true

        // Update materials 
        this.game.materials.updateObject(base)

        // Create instanced group
        this.instancedGroup = new InstancedGroup(this.references, base)

        this.items = []
        
        let i = 0
        for(const reference of this.references)
        {
            const crate = {}
            crate.id = i
            crate.isProvingGrounds = i >= this.provingGroundsStartIndex
            crate.exploded = false
            crate.graceUntil = crate.isProvingGrounds ? performance.now() + 1200 : 0
            crate.reference = reference.clone()
            crate.object = this.game.objects.add(
                {
                    model: reference,
                },
                {
                    type: 'dynamic',
                    position: reference.position.clone(),
                    rotation: reference.quaternion.clone(),
                    friction: 0.7,
                    mass: 0.02,
                    sleeping: !crate.isProvingGrounds,
                    colliders: [ { shape: 'cuboid', parameters: [ 0.5, 0.5, 0.5 ], category: 'object' } ],
                    waterGravityMultiplier: - 1,
                    contactThreshold: crate.isProvingGrounds ? 2.5 : 0,
                    onCollision: () =>
                    {
                        if(performance.now() < crate.graceUntil)
                            return
                        this.explode(crate)
                    }
                },
            )

            this.items.push(crate)

            i++
        }

        this.setSounds()

        // Tick update
        this.game.ticker.events.on('tick', () =>
        {
            for(const crate of this.items)
            {
                if(!crate.object.physical.body.isSleeping() && crate.object.physical.body.isEnabled())
                    crate.object.visual.object3D.needsUpdate = true
            }
        }, 10)
    }

    setSounds()
    {
        this.sounds = {}

        // Click sound
        this.sounds.triggerClick = this.game.audio.register({
            path: 'sounds/clicks/Source Metal Clicks Delicate Light Sharp Clip Mid 07.mp3',
            autoplay: false,
            loop: false,
            volume: 0.4,
            antiSpam: 0.1,
            positions: new THREE.Vector3(),
            onPlay: (item, coordinates) =>
            {
                item.positions[0].copy(coordinates)
                item.volume = 1
                item.rate = 0.7 + Math.random() * 1.3
            }
        })

        const paths = [
            'sounds/explosions/SmallImpactMediumE PE281202.mp3',
            'sounds/explosions/SmallImpactMediumE PE281203.mp3'
        ]

        this.sounds.explosions = []

        for(const path of paths)
        {
            this.sounds.explosions.push(
                this.game.audio.register({
                    path: path,
                    autoplay: false,
                    loop: false,
                    volume: 0.4,
                    antiSpam: 0.2,
                    positions: new THREE.Vector3(),
                    distanceFade: 25,
                    onPlay: (item, coordinates) =>
                    {
                        item.positions[0].copy(coordinates)
                        item.volume = 1
                        item.rate = 0.9 + Math.random() * 0.3
                    }
                })
            )
        }
    }

    explode(crate)
    {
        if(crate.exploded)
            return

        crate.exploded = true

        this.game.world?.areas?.circuit?.notifyBlastGrace?.(6.0)
        this.sounds.triggerClick.play(crate.reference.position)

        gsap.delayedCall(0.35, () =>
        {
            this.game.world?.areas?.circuit?.notifyBlastGrace?.(6.0)
            const body = crate.object.physical?.body
            const raw = body ? body.translation() : crate.reference.position
            const blastPos = new THREE.Vector3(raw.x, Math.max(raw.y, 0.2), raw.z)

            // Sound
            this.sounds.explosions[Math.floor(Math.random() * this.sounds.explosions.length)].play(blastPos)

            // Fireball shader + radial physics impulse (sends nearby crates flying & jolts rover)
            if(this.game.world.fireballs)
                this.game.world.fireballs.create(blastPos, 5.2, 6.5)
            else
                this.game.explosions.explode(blastPos, 6.5, 9)

            // Expanding ground shockwave ring flash + spark burst
            const ringGeo = new THREE.RingGeometry(0.4, 0.85, 28)
            const ringMat = new THREE.MeshBasicNodeMaterial({
                color: new THREE.Color('#FF9F43'),
                transparent: true,
                opacity: 0.9,
                side: THREE.DoubleSide,
                depthWrite: false,
            })
            const ring = new THREE.Mesh(ringGeo, ringMat)
            ring.rotation.x = -Math.PI * 0.5
            ring.position.set(blastPos.x, 0.14, blastPos.z)
            this.game.scene.add(ring)
            gsap.to(ring.scale, { x: 8.5, y: 8.5, z: 1, duration: 0.48, ease: 'power2.out' })
            gsap.to(ringMat, {
                opacity: 0,
                duration: 0.48,
                ease: 'power2.out',
                onComplete: () =>
                {
                    ring.removeFromParent()
                    ringGeo.dispose()
                    ringMat.dispose()
                }
            })

            if(this.game.world.confetti)
                this.game.world.confetti.pop(blastPos)

            // Disable without calling removeRigidBody so reset() stays crash-free
            this.game.objects.disable(crate.object)
            crate.object.visual.object3D.position.y += 100
            crate.object.visual.object3D.needsUpdate = true

            // Achievement + Telemetry Toast
            this.game.achievements.setProgress('explosiveCrates', crate.id)
            if(window.parent !== window)
            {
                window.parent.postMessage({
                    type: 'folio-toast',
                    id: `tnt-${crate.id}`,
                    title: 'TNT Detonated',
                    message: 'Boom! Shockwave cleared nearby crates.',
                }, window.location.origin)
            }
        })
    }

    resetProvingGrounds()
    {
        for(const crate of this.items)
        {
            if(!crate.isProvingGrounds)
                continue

            this.game.objects.resetObject(crate.object)
            crate.exploded = false
            crate.graceUntil = performance.now() + 1200
            crate.object.visual.object3D.position.copy(crate.object.physical.initialState.position)
            crate.object.visual.object3D.quaternion.copy(crate.object.physical.initialState.rotation)
            crate.object.visual.object3D.needsUpdate = true

            this.game.ticker.wait(2, () =>
            {
                const body = crate.object.physical.body
                body.setEnabled(true)
                body.setLinvel({ x: 0, y: 0, z: 0 }, true)
                body.setAngvel({ x: 0, y: 0, z: 0 }, true)
                body.wakeUp()
            })
        }

        this.instancedGroup.needsUpdate = true
    }

    reset()
    {
        for(const crate of this.items)
        {
            this.game.objects.resetObject(crate.object)
            crate.exploded = false

            this.game.ticker.wait(2, () =>
            {
                crate.object.physical.body.setEnabled(true)
            })
        }
        
        this.instancedGroup.needsUpdate = true

        // Disable every other object to prevent explosion trigger
        this.game.objects.list.forEach((object) =>
        {
            // console.log(this.game.objects)
            if(
                object.physical &&
                (object.physical.type === 'dynamic' || object.physical.type === 'kinematicPositionBased') &&
                object.physical.body.isEnabled()
            )
            {
                object.physical.body.setEnabled(false)

                // Wait a second and reactivate
                this.game.ticker.wait(1, () =>
                {
                    object.physical.body.setEnabled(true)

                    // Sleep
                    if(object.physical.initialState.sleeping)
                        object.physical.body.sleep()

                })
            }
        })
    }
}