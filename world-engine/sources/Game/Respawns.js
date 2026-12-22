import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class Respawns
{
    constructor(defaultName = 'landing')
    {
        this.game = Game.getInstance()
        this.defaultName = defaultName

        this.setItems()
    }

    setItems()
    {
        this.items = new Map()

        for(const child of this.game.resources.respawnsReferencesModel.scene.children)
        {
            child.rotation.reorder('YXZ')

            let name = child.name.replace(/^respawn(.+)$/i, '$1')

            name = name.charAt(0).toLowerCase() + name.slice(1)

            const item = {
                name: name,
                position: new THREE.Vector3(
                    child.position.x,
                    2.0,
                    child.position.z
                ),
                rotation: child.rotation.y
            }

            this.items.set(name, item)
        }

        // Move circuit spawn onto the starting grid facing the Start/Finish gantry (clear of podium)
        const circuit = this.items.get('circuit')
        if(circuit)
        {
            circuit.position.set(-13.71, 2.25, 6.2)
            circuit.rotation = 0
        }

        // Position Proving Grounds spawn on the dry concrete plaza facing West (-X)
        const bowling = this.items.get('bowling')
        if(bowling)
        {
            bowling.position.set(21.0, 2.0, 60.6)
            bowling.rotation = Math.PI
        }

        // Position Robotics Overlook spawn on the south edge of the beveled pad facing South (+Z)
        const altar = this.items.get('altar')
        if(altar)
        {
            this.items.set('overlook', {
                name: 'overlook',
                position: new THREE.Vector3(75.34, 2.0, -24.5),
                rotation: -Math.PI * 0.5,
            })
        }
    }

    getByName(name)
    {
        return this.items.get(name)
    }

    getDefault()
    {
        return this.items.get(this.defaultName)
    }

    getClosest(position)
    {
        let closestItem = null
        let closestDistance = Infinity

        this.items.forEach((item) =>
        {
            const distance = Math.hypot(item.position.x - position.x, item.position.z - position.z)

            if(distance < closestDistance)
            {
                closestDistance = distance
                closestItem = item
            }
        })

        return closestItem
    }
}