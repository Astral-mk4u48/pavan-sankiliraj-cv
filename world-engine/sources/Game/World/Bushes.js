import * as THREE from 'three/webgpu'
import { color, uniform } from 'three/tsl'
import { Foliage } from './Foliage.js'
import { Game } from '../Game.js'

// Keep bushes off the circuit asphalt straightaways/curves and relocated Proving Grounds pad.
function isBlockingRoadOrArena(x, z)
{
    // Relocated dry Proving Grounds plaza (z=60.5, x=-11..16)
    if(Math.abs(z - 60.5) < 4.5 && x > -12 && x < 17)
        return true

    // Main Start/Finish straightaway (x ≈ -11.25, z ∈ [-22, 18])
    if(Math.abs(x - (-11.25)) < 6.5 && z > -24 && z < 18)
        return true

    // West straightaway (x ≈ -61.5, z ∈ [-36, 72])
    if(Math.abs(x - (-61.5)) < 6.8 && z > -36 && z < 72)
        return true

    // North sweep (z ≈ -47.5, x ∈ [-24, 42])
    if(Math.abs(z - (-47.5)) < 6.5 && x > -24 && x < 42)
        return true

    // Sunken Overlook approach (x ≈ 75.2, z ∈ [-34, -14])
    if(Math.abs(x - 75.2) < 6.8 && z > -34 && z < -14)
        return true

    return false
}

export class Bushes
{
    constructor()
    {
        this.game = Game.getInstance()

        this.colorANode = uniform(color('#b4b536'))
        this.colorBNode = uniform(color('#d8cf3b'))
        const filtered = this.game.resources.bushesReferences.scene.children.filter((child) =>
            !isBlockingRoadOrArena(child.position.x, child.position.z)
        )
        this.foliage = new Foliage(filtered, this.colorANode, this.colorBNode)

        // Debug
        if(this.game.debug.active)
        {
            const debugPanel = this.game.debug.panel.addFolder({
                title: '🌳 Bushes',
                expanded: false,
            })
            this.game.debug.addThreeColorBinding(debugPanel, this.colorANode.value, 'colorA')
            this.game.debug.addThreeColorBinding(debugPanel, this.colorBNode.value, 'colorB')
            debugPanel.addBinding(this.foliage.material.shadowOffset, 'value', { label: 'shadowOffset', min: 0, max: 2, step: 0.001 })
        }
    }
}
