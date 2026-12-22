import * as THREE from 'three/webgpu'
import { Game } from '../Game.js'
import { Track } from '../Tracks.js'
import { Trails } from '../Trails.js'
import { remapClamp } from '../utilities/maths.js'
import { cameraPosition, color, Fn, min, mix, normalWorld, positionViewDirection, positionWorld, screenCoordinate, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
import { clamp } from 'three/src/math/MathUtils.js'
import gsap from 'gsap'
import { MeshDefaultMaterial } from '../Materials/MeshDefaultMaterial.js'

export class VisualVehicle
{
    constructor(model)
    {
        this.game = Game.getInstance()
        
        this.model = model

        this.setParts()
        this.setMainGroundTrack()
        this.setWheels()
        this.setBlinkers()
        this.setBackLights()
        this.setAntenna()
        this.setBoostTrails()
        this.setBoostAnimation()
        this.setScreenPosition()
        this.setPaints()

        this.tickCallback = () =>
        {
            this.update()
        }
        this.game.ticker.events.on('tick', this.tickCallback, 8)
    }

    destroy()
    {
        this.game.ticker.events.off('tick', this.tickCallback)

        if(this.blinkers)
        {
            this.game.inputs.events.off('left', this.blinkers.leftCallback)
            this.game.inputs.events.off('right', this.blinkers.rightCallback)
        }

        for(let partName in this.parts)
        {
            const part = this.parts[partName]
            part.removeFromParent()
        }

        this.game.tracks.remove(this.mainGroundTrack)

        for(const wheel of this.wheels.items)
        {
            this.game.tracks.remove(wheel.groundTrack)
        }
    }

    setParts()
    {
        this.parts = {}

        const searchList = [
            'bodyPainted',
            'chassis',
            'blinkerLeft',
            'blinkerRight',
            'stopLights',
            'backLights',
            'wheelContainer',
            'antenna',
            'cell1',
            'cell2',
            'cell3',
            'energy',
        ]
        for(let i = 0; i < searchList.length; i++)
        {
            searchList[i] = new RegExp(`^(${searchList[i]})`, 'i')
        }

        this.model.traverse((child) =>
        {
            if(child.isMesh)
            {
                child.receiveShadow = true
                child.castShadow = true
                child.material.shadowSide = THREE.BackSide
            }

            for(const search of searchList)
            {
                const match = child.name.match(search)

                if(match)
                {
                    this.parts[match[0]] = child
                }
            }
        })

        // Chassis
        this.parts.chassis.rotation.reorder('YXZ')
        this.game.materials.updateObject(this.parts.chassis)

        // Hide generic glowing triangle/cell meshes from the rover bed before mounting our custom astral-node core.
        for(const name of [ 'cell1', 'cell2', 'cell3', 'energy' ])
        {
            if(this.parts[name])
                this.parts[name].visible = false
        }

        this.addBrandDetails()
        this.game.scene.add(this.parts.chassis)

        // Blinker left
        if(this.parts.blinkerLeft)
            this.parts.blinkerLeft.visible = false

        // Blinker right
        if(this.parts.blinkerRight)
            this.parts.blinkerRight.visible = false

        // Stop lights
        if(this.parts.stopLights)
            this.parts.stopLights.visible = false

        // Back lights
        if(this.parts.backLights)
            this.parts.backLights.visible = false

        // Wheel
        this.game.materials.updateObject(this.parts.wheelContainer)
    }

    addBrandDetails()
    {
        // Rear ASTRAL-01 license plate facing -X (vehicle forward is +X in folio-2025).
        const plateCanvas = document.createElement('canvas')
        plateCanvas.width = 256
        plateCanvas.height = 96
        const ctx = plateCanvas.getContext('2d')
        ctx.fillStyle = '#181B20'
        ctx.fillRect(0, 0, 256, 96)
        ctx.fillStyle = '#D92638'
        ctx.fillRect(0, 0, 256, 12)
        ctx.fillStyle = '#00DD72'
        ctx.fillRect(0, 88, 256, 8)
        ctx.fillStyle = '#F8F9FA'
        ctx.font = '700 42px monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('ASTRAL-01', 128, 52)

        const plateTexture = new THREE.CanvasTexture(plateCanvas)
        plateTexture.colorSpace = THREE.SRGBColorSpace
        const plateMaterial = new THREE.MeshBasicNodeMaterial({ map: plateTexture })
        const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.24), plateMaterial)
        plateMesh.position.set(-1.36, 0.08, 0)
        plateMesh.rotation.y = -Math.PI * 0.5
        this.parts.chassis.add(plateMesh)

        // Hardware trim materials matching all 6 unified rover finishes
        this.trimMaterials = {
            crimsonObsidian: new MeshDefaultMaterial({ colorNode: color('#D92638'), hasWater: false }),
            studioWhite: new MeshDefaultMaterial({ colorNode: color('#0F4C81'), hasWater: false }),
            emeraldCarbon: new MeshDefaultMaterial({ colorNode: color('#10B981'), hasWater: false }),
            roseChrome: new MeshDefaultMaterial({ colorNode: color('#E8799B'), hasWater: false }),
            overclockedCyan: new MeshDefaultMaterial({ colorNode: color('#22D3EE'), hasWater: false }),
            astralStarfield: new MeshDefaultMaterial({ colorNode: color('#818CF8'), hasWater: false }),
        }
        this.trimBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.18), this.trimMaterials.crimsonObsidian)
        this.trimBar.position.set(-1.26, 0.42, 0)
        this.parts.chassis.add(this.trimBar)

        // Custom low-poly astral-node mini server core + radar module inside the rover bed
        this.bedCore = new THREE.Group()
        this.bedCore.position.set(-0.90, 0.24, 0)

        const housingMat = new MeshDefaultMaterial({ colorNode: color('#1E2433'), hasWater: false })
        const railMat = new MeshDefaultMaterial({ colorNode: color('#64748B'), hasWater: false })
        const coreBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.82), housingMat)
        coreBox.castShadow = true
        coreBox.receiveShadow = true
        this.bedCore.add(coreBox)

        // Brushed-metal rack rails flanking the server core
        for(const rz of [ -0.42, 0.42 ])
        {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.38, 0.05), railMat)
            rail.position.z = rz
            this.bedCore.add(rail)
        }

        // Accent rib across top tied to active rover finish trim
        this.bedAccentRib = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.14), this.trimMaterials.crimsonObsidian)
        this.bedAccentRib.position.set(0, 0.19, 0)
        this.bedCore.add(this.bedAccentRib)

        // 4 pulsing cyan/emerald telemetry LED bars along the rear face
        this.bedLeds = []
        for(let i = 0; i < 4; i++)
        {
            const intensity = uniform(i % 2 === 0 ? 1.85 : 0.4)
            const ledColor = i % 2 === 0 ? vec3(0.13, 0.83, 0.93) : vec3(0.0, 0.87, 0.52)
            const led = new THREE.Mesh(
                new THREE.BoxGeometry(0.03, 0.045, 0.14),
                new THREE.MeshBasicNodeMaterial({ colorNode: ledColor.mul(intensity) })
            )
            led.position.set(-0.295, 0.07 - Math.floor(i / 2) * 0.12, -0.18 + (i % 2) * 0.36)
            this.bedCore.add(led)
            this.bedLeds.push({ intensity, phase: i * 1.2 })
        }

        // Compact rotating low-poly radar dish / micro-antenna on rear corner
        this.bedRadar = new THREE.Group()
        this.bedRadar.position.set(0.12, 0.22, -0.28)
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.22, 8), railMat)
        mast.position.y = 0.08
        this.bedRadar.add(mast)
        const dish = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.09, 10), railMat)
        dish.rotation.x = Math.PI * 0.35
        dish.position.set(0, 0.2, 0.02)
        this.bedRadar.add(dish)
        const ping = new THREE.Mesh(
            new THREE.SphereGeometry(0.032, 8, 8),
            new THREE.MeshBasicNodeMaterial({ colorNode: vec3(0.13, 0.83, 0.93).mul(1.7) })
        )
        ping.position.set(0, 0.24, 0.07)
        this.bedRadar.add(ping)
        this.bedCore.add(this.bedRadar)

        this.parts.chassis.add(this.bedCore)

        // Subtle roof telemetry pips
        const ledMat = new THREE.MeshBasicNodeMaterial({ colorNode: vec3(0.13, 0.83, 0.93).mul(1.45) })
        for(const z of [ -0.22, 0, 0.22 ])
        {
            const led = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.09), ledMat)
            led.position.set(-0.62, 0.62, z)
            this.parts.chassis.add(led)
        }
    }

    setPaints()
    {
        this.paints = {}

        this.paints.choices = {}
        this.paints.choices.crimsonObsidian = this.game.materials.createGradient('crimsonObsidianGradient', '#4A5263', '#252A36', this.game.materials.debugPanel?.addFolder({ title: 'crimsonObsidianGradient' }))
        this.paints.choices.studioWhite = this.game.materials.createGradient('studioWhiteGradient', '#F8FAFC', '#CBD5E1', this.game.materials.debugPanel?.addFolder({ title: 'studioWhiteGradient' }))
        this.paints.choices.emeraldCarbon = this.game.materials.createGradient('emeraldCarbonGradient', '#33594D', '#1B2B28', this.game.materials.debugPanel?.addFolder({ title: 'emeraldCarbonGradient' }))
        this.paints.choices.roseChrome = this.game.materials.createGradient('roseChromeGradient', '#F0A8BE', '#4A3548', this.game.materials.debugPanel?.addFolder({ title: 'roseChromeGradient' }))
        this.paints.choices.overclockedCyan = this.game.materials.createGradient('overclockedCyanGradient', '#2A4158', '#111824', this.game.materials.debugPanel?.addFolder({ title: 'overclockedCyanGradient' }))
        this.paints.choices.obsidian = this.paints.choices.crimsonObsidian
        this.paints.choices.red = this.game.materials.getFromName('redGradient')
        this.paints.choices.orange = this.game.materials.createGradient('orangeGradient', '#D92638', '#6E1423', this.game.materials.debugPanel?.addFolder({ title: 'orangeGradient' }))
        this.paints.choices.white = this.paints.choices.studioWhite
        this.paints.choices.black = this.game.materials.createGradient('blackGradient', '#2F3542', '#171A21', this.game.materials.debugPanel?.addFolder({ title: 'blackGradient' }))
        
        // Flames
        {
            const material = this.paints.choices.red.clone()
            const baseOutput = material.outputNode
            const colorA = uniform(color('#ff9c20'))
            const colorB = uniform(color('#ff0000'))
            const emissiveStrength = uniform(7.75)

            material.outputNode = Fn(() =>
            {
                // Flames
                {
                    const newUv = uv(1).toVar()
                    const uv3 = newUv.sub(vec2(0, this.game.ticker.elapsedScaledUniform.mul(-0.075))).mul(vec2(0.96 * 1.3, 0.35 * 1.3))
                    const noise3 = texture(this.game.noises.voronoi, uv3).r

                    const uv4 = newUv.sub(vec2(0, this.game.ticker.elapsedScaledUniform.mul(-0.041))).mul(vec2(1.28 * 1.3, 0.75 * 1.3))
                    const noise4 = texture(this.game.noises.voronoi, uv4).r

                    const noiseFinal = min(noise3, noise4)
                    const stepTreshold = newUv.y.oneMinus()
                    const flameMix = noiseFinal.step(stepTreshold)

                    const flameColor = mix(colorA, colorB, newUv.y).mul(emissiveStrength)

                    baseOutput.rgb.assign(mix(baseOutput.rgb, flameColor, flameMix))
                }


                return baseOutput
            })()

            this.paints.choices.flames = material

            // Debug
            if(this.game.debug.active && this.game.materials.debugPanel)
            {
                const debugPanel = this.game.materials.debugPanel.addFolder({
                    title: 'flames',
                    expanded: true,
                })
                this.game.debug.addThreeColorBinding(debugPanel, colorA.value, 'flamesColorA')
                this.game.debug.addThreeColorBinding(debugPanel, colorB.value, 'flamesColorB')
                debugPanel.addBinding(emissiveStrength, 'value', { label: 'emissiveStrength', min: 1, max: 10, step: 0.001 })
            }
        }
        
        // Abyssal
        {
            const material = new THREE.MeshBasicMaterial({ wireframe: false })
            const fresnelColor = uniform(color('#6053ff'))
            const fresnelIntensity = uniform(30)
            const starsIntensity = uniform(10)

            material.outputNode = Fn(() =>
            {
                const starsUv = screenCoordinate.div(256).fract()
                const starsColor = texture(this.game.resources.behindTheSceneStarsTexture, starsUv).rgb.pow(2).mul(starsIntensity)
				
                const viewDirection = positionWorld.sub( cameraPosition ).normalize();
                const fresnel = viewDirection.dot(normalWorld).remapClamp(-0.2, -0.4, 1, 0)
                
                const fresnelFinalColor = fresnelColor.mul(fresnelIntensity)
                const finalColor = mix(starsColor, fresnelFinalColor, fresnel)

                finalColor.assign(MeshDefaultMaterial.revealDiscardNodeBuilder(this.game, finalColor))

                return vec4(finalColor, 1)
            })()

            this.paints.choices.abyssal = material
            this.paints.choices.astralStarfield = material

            // Debug
            if(this.game.debug.active && this.game.materials.debugPanel)
            {
                const debugPanel = this.game.materials.debugPanel.addFolder({
                    title: 'abyssal',
                    expanded: true,
                })
                this.game.debug.addThreeColorBinding(debugPanel, fresnelColor.value, 'fresnelColor')
                debugPanel.addBinding(fresnelIntensity, 'value', { label: 'fresnelIntensity', min: 1, max: 40, step: 0.001 })
                debugPanel.addBinding(starsIntensity, 'value', { label: 'starsIntensity', min: 1, max: 40, step: 0.001 })
            }
        }

        this.paints.changeTo = (name = 'crimsonObsidian') =>
        {
            const material = this.paints.choices[name]

            if(!material)
                return false

            this.parts.bodyPainted.material = material

            for(const wheel of this.wheels.items)
            {
                if(wheel.painted)
                    wheel.painted.material = material
            }

            if(this.trimBar && this.trimMaterials?.[name])
                this.trimBar.material = this.trimMaterials[name]

            if(this.bedAccentRib && this.trimMaterials?.[name])
                this.bedAccentRib.material = this.trimMaterials[name]

            this.currentPaint = name
            return true
        }

        this.setPaintPreset = (preset = 'crimsonObsidian') =>
        {
            const safe = this.trimMaterials?.[preset] ? preset : 'crimsonObsidian'
            if(this.game.achievements?.rewards?.set)
            {
                const ok = this.game.achievements.rewards.set(safe)
                if(!ok)
                    return false
                return true
            }
            return this.paints.changeTo(safe)
        }
        
        // Restore persisted unlocked finish from Achievements (defaults to Crimson Obsidian)
        const initialPaint = this.game.achievements?.rewards?.current?.name || 'crimsonObsidian'
        this.paints.changeTo(initialPaint)

        this.game.achievements.events.on('rewardActiveChange', (reward) =>
        {
            this.paints.changeTo(reward.name || 'crimsonObsidian')
        })
    }

    setMainGroundTrack()
    {
        this.mainGroundTrack = this.game.tracks.add(new Track(1.5, 'g'))
    }

    setWheels()
    {
        // Setup
        this.wheels = {}
        this.wheels.items = []
        this.wheels.steering = 0

        // Create wheels
        for(let i = 0; i < 4; i++)
        {
            const wheel = {}

            // Clone group
            wheel.container = this.parts.wheelContainer.clone(true)
            this.parts.chassis.add(wheel.container)

            wheel.container.traverse((child) =>
            {
                if(child.name.match(/^wheelSuspension/))
                    wheel.suspension = child
                if(child.name.match(/^wheelCylinder/))
                    wheel.cylinder = child
                if(child.name.match(/^wheelPainted/))
                    wheel.painted = child
            })
            
            // Cylinder (actual wheel)
            wheel.cylinder.position.set(0, 0, 0)
            
            if(i === 0 || i === 2)
                wheel.container.rotation.y = Math.PI

            // Add new track
            wheel.groundTrack = this.game.tracks.add(new Track(0.5, 'r'))

            this.wheels.items.push(wheel)
        }
    }

    setBlinkers()
    {
        if(!this.parts.blinkerLeft)
            return
            
        this.blinkers = {}

        let running = false
        let on = false

        const start = () =>
        {
            if(running)
                return

            running = true
            on = true

            this.parts.blinkerLeft.visible = this.game.inputs.actions.get('left').active ? on : false
            this.parts.blinkerRight.visible = this.game.inputs.actions.get('right').active ? on : false

            gsap.delayedCall(0.8, blink)
        }

        const blink = () =>
        {
            on = !on

            this.parts.blinkerLeft.visible = this.game.inputs.actions.get('left').active ? on : false
            this.parts.blinkerRight.visible = this.game.inputs.actions.get('right').active ? on : false

            if(!this.game.inputs.actions.get('left').active && !this.game.inputs.actions.get('right').active && !on)
            {
                running = false
            }
            else
            {
                gsap.delayedCall(0.8, blink)
            }
        }

        this.blinkers.leftCallback = (active) =>
        {
            if(active.active)
                start()
        }
        
        this.blinkers.rightCallback = (active) =>
        {
            if(active.active)
                start()
        }

        this.game.inputs.events.on('left', this.blinkers.leftCallback)
        this.game.inputs.events.on('right', this.blinkers.rightCallback)
    }

    setBackLights()
    {
        this.backLights = {}
        this.backLights.material = new THREE.MeshBasicNodeMaterial({ colorNode: vec3(2.2) })
    }

    setAntenna()
    {
        if(!this.parts.antenna)
            return

        this.antenna = {}
        this.antenna.target = new THREE.Vector3(0, 2, 0)
        this.antenna.target = new THREE.Vector3(0, 2, 0)
        this.antenna.object = this.parts.antenna
        this.antenna.head = this.game.resources.vehicle.scene.getObjectByName('antennaHead')
        this.antenna.headAxle = this.antenna.head.children[0]
        this.antenna.headReference = this.antenna.object.getObjectByName('antennaHeadReference')

        this.game.materials.updateObject(this.antenna.head)
        this.game.scene.add(this.antenna.head)
    }

    setBoostTrails()
    {
        this.boostTrails = {}
        this.boostTrails.instance = new Trails()

        this.boostTrails.leftReference = new THREE.Object3D()
        this.boostTrails.leftReference.position.set(-1.28, 0.1, -0.55)
        this.parts.chassis.add(this.boostTrails.leftReference)

        this.boostTrails.left = this.boostTrails.instance.create()
        this.boostTrails.leftReference.getWorldPosition(this.boostTrails.left.position)
    
        this.boostTrails.rightReference = new THREE.Object3D()
        this.boostTrails.rightReference.position.set(-1.28, 0.1, 0.55)
        this.parts.chassis.add(this.boostTrails.rightReference)

        this.boostTrails.right = this.boostTrails.instance.create()
        this.boostTrails.rightReference.getWorldPosition(this.boostTrails.right.position)
    }

    setBoostAnimation()
    {
        this.boostAnimation = {}
        this.boostAnimation.mix = 0
        this.boostAnimation.speed = 1.2
        this.boostAnimation.mixUniform = uniform(0)

        // Energy
        if(this.parts.energy)
        {
            const emissiveOuput = this.game.materials.getFromName('emissivePurpleRadialGradient').outputNode
            const defaultOutput = this.parts.energy.material.outputNode

            const material = new THREE.MeshLambertNodeMaterial()
            material.outputNode = mix(defaultOutput, emissiveOuput, this.boostAnimation.mixUniform)

            this.parts.energy.material = material
        }
    }

    setScreenPosition()
    {
        this.screenPosition = new THREE.Vector2(0, 0)
        this.overdriveActive = false
    }

    setOverdriveVisual(active)
    {
        this.overdriveActive = Boolean(active)
        if(this.boostTrails?.left?.material?.color)
            this.boostTrails.left.material.color.set(this.overdriveActive ? '#E8799B' : '#FFFFFF')
        if(this.boostTrails?.right?.material?.color)
            this.boostTrails.right.material.color.set(this.overdriveActive ? '#22D3EE' : '#FFFFFF')
    }

    update()
    {
        const physicalVehicle = this.game.physicalVehicle
        
        // Chassis
        this.parts.chassis.position.copy(physicalVehicle.position)
        this.parts.chassis.quaternion.copy(physicalVehicle.quaternion)
        
        // Wheels
        this.wheels.steering += ((this.game.player.steering * physicalVehicle.steeringAmplitude) - this.wheels.steering) * this.game.ticker.deltaScaled * 16

        const wheelsRotation = (physicalVehicle.forwardSpeed) / physicalVehicle.wheels.settings.radius * 0.006

        for(let i = 0; i < 4; i++)
        {
            const visualWheel = this.wheels.items[i]
            const physicalWheel = physicalVehicle.wheels.items[i]

            // visualWheel.container.position.copy(physicalWheel.basePosition)

            if(!this.game.inputs.actions.get('brake').active || this.game.inputs.actions.get('forward').active || this.game.inputs.actions.get('backward').active)
            {
                if(i === 0 || i === 2)
                    visualWheel.cylinder.rotation.z += wheelsRotation
                else
                    visualWheel.cylinder.rotation.z -= wheelsRotation
            }

            if(i === 0)
                visualWheel.container.rotation.y = Math.PI + this.wheels.steering

            if(i === 1)
                visualWheel.container.rotation.y = this.wheels.steering
  
            const suspensionLength = physicalWheel.suspensionLength
            let wheelY = physicalWheel.basePosition.y - suspensionLength
            wheelY = Math.min(wheelY, -0.5)

            visualWheel.container.position.x = physicalWheel.basePosition.x
            visualWheel.container.position.y += (wheelY - visualWheel.container.position.y) * 25 * this.game.ticker.deltaScaled
            visualWheel.container.position.z = physicalWheel.basePosition.z

            if(visualWheel.suspension)
            {
                const suspensionScale = Math.abs(visualWheel.container.position.y) - 0.5
                visualWheel.suspension.scale.y = suspensionScale
            }

            // Ground tracks
            visualWheel.groundTrack.update(physicalWheel.contactPoint, physicalWheel.inContact)
        }

        // Main ground track
        this.mainGroundTrack.update(physicalVehicle.position, physicalVehicle.position.y < 1.5)

        // Antenna
        if(this.antenna)
        {
            const angle = Math.atan2(this.antenna.target.x - physicalVehicle.position.x, this.antenna.target.z - physicalVehicle.position.z)
            this.antenna.object.rotation.y = angle - this.parts.chassis.rotation.y
            this.antenna.headReference.getWorldPosition(this.antenna.head.position)
            this.antenna.head.lookAt(this.antenna.target)

            const antennaTargetDistance = this.antenna.target.distanceTo(physicalVehicle.position)
            
            const antennaRotationSpeed = remapClamp(antennaTargetDistance, 50, 5, 1, 10)
            this.antenna.headAxle.rotation.z += this.game.ticker.deltaScaled * antennaRotationSpeed
        }

        // Stop/back lights
        if(this.game.player.braking)
        {
            if(this.parts.stopLights)
                this.parts.stopLights.visible = true

            if(this.parts.backLights)
            {
                this.parts.backLights.visible = true
                this.parts.backLights.material = this.game.materials.getFromName('emissiveOrangeRadialGradient')
            }
        }
        else
        {
            if(this.parts.stopLights)
                this.parts.stopLights.visible = false

            if(this.parts.backLights)
            {
                // Backward
                if(this.game.player.accelerating < 0)
                {
                    this.parts.backLights.visible = true
                    this.parts.backLights.material = this.backLights.material
                }
                // Backward
                else
                {
                    this.parts.backLights.visible = false
                }
            }
        }

        // Boost trails (enhanced during Overdrive Boost)
        const isMovingFast = physicalVehicle.goingForward && this.game.player.accelerating > 0
        const trailAlpha = isMovingFast && (this.game.player.boosting || this.overdriveActive)
            ? (this.overdriveActive ? 1 : 0.9)
            : 0
        this.boostTrails.leftReference.getWorldPosition(this.boostTrails.left.position)
        this.boostTrails.left.alpha = trailAlpha
        this.boostTrails.rightReference.getWorldPosition(this.boostTrails.right.position)
        this.boostTrails.right.alpha = trailAlpha

        // Boost animation
        this.boostAnimation.mix += (this.game.player.boosting ? 1 : - 1) * this.game.ticker.deltaScaled * this.boostAnimation.speed
        this.boostAnimation.mix = clamp(this.boostAnimation.mix, 0, 1)
        this.boostAnimation.mixUniform.value = 1 - Math.pow(1 - this.boostAnimation.mix, 7)

        // Custom astral-node bed telemetry LEDs + radar dish rotation
        if(this.bedRadar)
            this.bedRadar.rotation.y += this.game.ticker.deltaScaled * (this.game.player.boosting ? 3.2 : 1.05)

        if(this.bedLeds)
        {
            const t = this.game.ticker.elapsed
            for(const led of this.bedLeds)
            {
                led.intensity.value = Math.sin(t * (this.game.player.boosting ? 6.5 : 2.8) + led.phase) > 0.05 ? 2.15 : 0.35
            }
        }

        // Screen position
        const vector = new THREE.Vector3()
        vector.setFromMatrixPosition(this.parts.chassis.matrixWorld)
        vector.project(this.game.view.camera)

        this.screenPosition.x = (vector.x * 0.5 + 0.5)
        this.screenPosition.y = (vector.y * -0.5 + 0.5)
    }
}