import * as THREE from 'three/webgpu'
import { Cycles } from './Cycles.js'

const presets = {
    day:   { revealColor: new THREE.Color('#00DD72'), revealIntensity: 8, electricField: 0, temperature: 5, lightColor: new THREE.Color('#DCEBFF'), lightIntensity: 1.25, shadowColor: new THREE.Color('#2B4C7E'), fogColorA: new THREE.Color('#5F89A8'), fogColorB: new THREE.Color('#9DBDD4'), fogNearRatio: 0.315, fogFarRatio: 1.25 },
    dusk:  { revealColor: new THREE.Color('#00DD72'), revealIntensity: 6.5, electricField: 0.25, temperature: 0, lightColor: new THREE.Color('#FFC48C'), lightIntensity: 1.35, shadowColor: new THREE.Color('#1E2E5C'), fogColorA: new THREE.Color('#172740'), fogColorB: new THREE.Color('#2E4563'), fogNearRatio: 0.05, fogFarRatio: 1.25 },
    night: { revealColor: new THREE.Color('#00DD72'), revealIntensity: 8, electricField: 1, temperature: -4, lightColor: new THREE.Color('#6C9CFF'), lightIntensity: 3.0, shadowColor: new THREE.Color('#0E1A3B'), fogColorA: new THREE.Color('#0B162B'), fogColorB: new THREE.Color('#132642'), fogNearRatio: -0.65, fogFarRatio: 1.05 },
    dawn:  { revealColor: new THREE.Color('#00DD72'), revealIntensity: 5.5, electricField: 0.25, temperature: 2, lightColor: new THREE.Color('#FFB87A'), lightIntensity: 1.3, shadowColor: new THREE.Color('#2C3A66'), fogColorA: new THREE.Color('#263C59'), fogColorB: new THREE.Color('#7C5A58'), fogNearRatio: 0.25, fogFarRatio: 1.25 },
}

export class DayCycles extends Cycles
{
    constructor()
    {
        const forcedProgress = import.meta.env.VITE_DAY_CYCLE_PROGRESS ? parseFloat(import.meta.env.VITE_DAY_CYCLE_PROGRESS) : 0.26
        super('🕜 Day Cycles', 4 * 60, forcedProgress, false)
    }

    get presets()
    {
        return presets
    }

    getKeyframesDescriptions()
    {
        // Debug
        if(this.game.debug.active)
        {
            this.debugPanel.addBinding(this, 'duration', { min: 1, max: 60 * 10, step: 1 })

            for(const presetKey in presets)
            {
                const preset = presets[presetKey]
                const presetsDebugPanel = this.debugPanel.addFolder({
                    title: presetKey,
                    expanded: true,
                })

                this.game.debug.addThreeColorBinding(presetsDebugPanel, preset.revealColor, 'revealColor')
                presetsDebugPanel.addBinding(preset, 'revealIntensity', { min: 0, max: 20, step: 0.001 })
                this.game.debug.addThreeColorBinding(presetsDebugPanel, preset.lightColor, 'lightColor')
                presetsDebugPanel.addBinding(preset, 'lightIntensity', { min: 0, max: 20 })
                this.game.debug.addThreeColorBinding(presetsDebugPanel, preset.shadowColor, 'shadowColor')
                this.game.debug.addThreeColorBinding(presetsDebugPanel, preset.fogColorA, 'fogColorA')
                this.game.debug.addThreeColorBinding(presetsDebugPanel, preset.fogColorB, 'fogColorB')
                presetsDebugPanel.addBinding(preset, 'fogNearRatio', { label: 'near', min: -2, max: 2, step: 0.001 })
                presetsDebugPanel.addBinding(preset, 'fogFarRatio', { label: 'far', min: -2, max: 2, step: 0.001 })
            }
        }

        return [
            [
                { properties: presets.day, stop: 0.0 }, // day
                { properties: presets.day, stop: 0.15 }, // day
                { properties: presets.dusk, stop: 0.25 }, // Dusk
                { properties: presets.night, stop: 0.35 }, // Night
                { properties: presets.night, stop: 0.6 }, // Night
                { properties: presets.dawn, stop: 0.8 }, // Dawn
                { properties: presets.day, stop: 0.9 }, // day
            ]
        ]
    }

    getIntervalDescriptions()
    {
        return [
            { name: 'night', start: 0.25, end: 0.7 },
            { name: 'deepNight', start: 0.35, end: 0.6 },
        ]
    }
}