import * as THREE from 'three/webgpu'
import { Game } from '../Game.js'

const SHARD_LOCATIONS = [
    { id: 'spawn-bridge',  label: 'Spawn Bridge',       x: 50.5,  y: 1.5,  z: 28.5 },
    { id: 'projects-edge', label: 'Projects Terrace',   x: 41.0,  y: 1.5,  z: 6.5 },
    { id: 'timeline-arch', label: 'Timeline Strip',     x: 26.5,  y: 1.5,  z: -7.5 },
    { id: 'circuit-west',  label: 'Circuit West',       x: -61.8, y: 1.5,  z: -22.0 },
    { id: 'circuit-north', label: 'Circuit Hairpin',    x: -15.5, y: 1.5,  z: -47.2 },
    { id: 'circuit-nw',    label: 'North-West Clearing',x: -56.5, y: 1.5,  z: -62.0 },
    { id: 'overlook-east', label: 'East Overlook',      x: 71.0,  y: 1.5,  z: -20.5 },
    { id: 'proving-jump',  label: 'Proving Ramp Apex',  x: -1.6,  y: 2.35, z: 58.0 },
]

const STORAGE_KEY = 'astralDataShards'

export class DataShards
{
    constructor()
    {
        this.game = Game.getInstance()
        this.collected = this.loadCollected()
        this.items = []
        this.group = new THREE.Group()
        this.group.name = 'astralDataShards'
        this.game.scene.add(this.group)

        this.setSounds()
        this.spawnShards()

        // Sync existing collected shards into Achievements cleanly
        if(this.collected.size > 0 && this.game.achievements)
            this.game.achievements.setProgress('shardHunter', [ ...this.collected ])

        this.emitState()

        this.game.ticker.events.on('tick', () =>
        {
            this.update()
        }, 12)
    }

    loadCollected()
    {
        try
        {
            const raw = localStorage.getItem(STORAGE_KEY)
            if(raw)
            {
                const parsed = JSON.parse(raw)
                if(Array.isArray(parsed))
                    return new Set(parsed.filter((s) => typeof s === 'string'))
            }
        }
        catch
        {
            // Ignore restricted storage.
        }
        return new Set()
    }

    saveCollected()
    {
        try
        {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([ ...this.collected ]))
        }
        catch
        {
            // Ignore restricted storage.
        }
    }

    setSounds()
    {
        this.collectSound = this.game.audio.register({
            path: 'sounds/circuit/checkpoint/Win Score 1.mp3',
            autoplay: false,
            loop: false,
            volume: 0.55,
            antiSpam: 0.15,
        })
    }

    spawnShards()
    {
        const shardScene = this.game.resources.shardModel?.scene
        const sourceMesh = shardScene?.getObjectByName('main') || shardScene?.children?.find((c) => c.isMesh)
        const baseGeo = sourceMesh?.geometry || new THREE.OctahedronGeometry(0.42, 0)

        const matRose = new THREE.MeshBasicNodeMaterial({
            color: new THREE.Color('#E8799B'),
        })
        const matCyan = new THREE.MeshBasicNodeMaterial({
            color: new THREE.Color('#22D3EE'),
        })

        SHARD_LOCATIONS.forEach((loc, idx) =>
        {
            const wrapper = new THREE.Group()
            wrapper.position.set(loc.x, loc.y, loc.z)

            const mesh = new THREE.Mesh(baseGeo, idx % 2 === 0 ? matCyan : matRose)
            mesh.scale.setScalar(sourceMesh?.geometry ? 1.85 : 1.1)
            wrapper.add(mesh)

            const halo = new THREE.Mesh(
                new THREE.TorusGeometry(0.72, 0.04, 8, 24),
                idx % 2 === 0 ? matRose : matCyan
            )
            halo.rotation.x = Math.PI * 0.42
            wrapper.add(halo)

            const isCollected = this.collected.has(loc.id)
            wrapper.visible = !isCollected
            this.group.add(wrapper)

            this.items.push({
                ...loc,
                wrapper,
                halo,
                phase: idx * 0.85,
                collected: isCollected,
            })
        })
    }

    collect(item)
    {
        if(item.collected)
            return

        item.collected = true
        item.wrapper.visible = false
        this.collected.add(item.id)
        this.saveCollected()

        this.collectSound.play()
        if(this.game.world.confetti)
            this.game.world.confetti.pop(new THREE.Vector3(item.x, item.y, item.z))

        this.game.achievements?.setProgress('shardHunter', item.id)
        this.game.map?.texture?.invalidate?.()

        const count = this.collected.size
        const total = SHARD_LOCATIONS.length
        const unlockedOverdrive = count >= total

        if(unlockedOverdrive)
        {
            this.game.physicalVehicle?.setOverdrive?.(true)
        }

        if(window.parent !== window)
        {
            window.parent.postMessage({
                type: 'folio-toast',
                id: `shard-${item.id}`,
                title: unlockedOverdrive
                    ? 'ALL 8 SHARDS RECOVERED'
                    : `DATA SHARD // ${count}/${total}`,
                message: unlockedOverdrive
                    ? 'Overdrive Boost UNLOCKED & engaged!'
                    : `${item.label} recovered.`,
            }, window.location.origin)
        }

        this.emitState()
    }

    getUncollected()
    {
        return this.items.filter((item) => !item.collected).map((item) => ({ id: item.id, label: item.label, x: item.x, z: item.z }))
    }

    getCollectedCount()
    {
        return this.collected.size
    }

    getTotalCount()
    {
        return SHARD_LOCATIONS.length
    }

    emitState()
    {
        if(window.parent === window)
            return
        const count = this.collected.size
        window.parent.postMessage({
            type: 'folio-shards-state',
            collected: [ ...this.collected ],
            count,
            total: SHARD_LOCATIONS.length,
            overdriveUnlocked: count >= SHARD_LOCATIONS.length,
        }, window.location.origin)
    }

    update()
    {
        const t = this.game.ticker.elapsed
        const playerPos = this.game.player?.position

        for(const item of this.items)
        {
            if(item.collected)
                continue

            item.wrapper.rotation.y = t * 1.45 + item.phase
            item.wrapper.position.y = item.y + Math.sin(t * 2.4 + item.phase) * 0.24
            item.halo.rotation.z = t * 1.9 + item.phase

            if(playerPos)
            {
                const dist = Math.hypot(playerPos.x - item.x, playerPos.z - item.z)
                if(dist < 2.75 && Math.abs(playerPos.y - item.y) < 3.4)
                    this.collect(item)
            }
        }
    }
}
