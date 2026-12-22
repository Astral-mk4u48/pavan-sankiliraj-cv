import * as THREE from 'three/webgpu'
import gsap from 'gsap'
import { Cycles } from './Cycles.js'

const presets = {
    roseDusk:    { revealColor: new THREE.Color('#00DD72'), revealIntensity: 6.5, electricField: 0.2,  temperature: 3,  lightColor: new THREE.Color('#FFD4C4'), lightIntensity: 1.42, shadowColor: new THREE.Color('#7E63DC'), fogColorA: new THREE.Color('#E87BA6'), fogColorB: new THREE.Color('#5E4FA2'), fogNearRatio: 0.16, fogFarRatio: 1.32 },
    goldenDay:   { revealColor: new THREE.Color('#00DD72'), revealIntensity: 6.0, electricField: 0.0,  temperature: 6,  lightColor: new THREE.Color('#FFF0D4'), lightIntensity: 1.36, shadowColor: new THREE.Color('#6F94E8'), fogColorA: new THREE.Color('#6CC4E0'), fogColorB: new THREE.Color('#F2B990'), fogNearRatio: 0.28, fogFarRatio: 1.35 },
    midnightLab: { revealColor: new THREE.Color('#00DD72'), revealIntensity: 8.0, electricField: 0.6,  temperature: -2, lightColor: new THREE.Color('#C4DCFF'), lightIntensity: 1.68, shadowColor: new THREE.Color('#4E68C9'), fogColorA: new THREE.Color('#1D355E'), fogColorB: new THREE.Color('#3B2D70'), fogNearRatio: -0.25, fogFarRatio: 1.2 },
}

export class DayCycles extends Cycles
{
    constructor()
    {
        // Hold steady on our curated radiant Rose Dusk mood by default; users can switch live.
        super('🕜 Day Cycles', 4 * 60, 0.25, true)
        this.currentAtmosphere = 'roseDusk'
        this.setAtmosphere('roseDusk', 0)
    }

    get presets()
    {
        return presets
    }

    setAtmosphere(name = 'roseDusk', duration = 0.85)
    {
        const preset = presets[name] || presets.roseDusk
        this.currentAtmosphere = presets[name] ? name : 'roseDusk'
        const targetProgress = this.currentAtmosphere === 'midnightLab' ? 0.5 : (this.currentAtmosphere === 'goldenDay' ? 0.08 : 0.25)

        if(duration === 0 || this.override.strength < 1)
        {
            this.override.start({
                revealColor: preset.revealColor.clone(),
                revealIntensity: preset.revealIntensity,
                electricField: preset.electricField,
                temperature: preset.temperature,
                lightColor: preset.lightColor.clone(),
                lightIntensity: preset.lightIntensity,
                shadowColor: preset.shadowColor.clone(),
                fogColorA: preset.fogColorA.clone(),
                fogColorB: preset.fogColorB.clone(),
                fogNearRatio: preset.fogNearRatio,
                fogFarRatio: preset.fogFarRatio,
                progress: targetProgress,
            }, duration)
        }
        else
        {
            // Smoothly lerp existing override values instead of snapping when already at strength 1.
            for(const key of [ 'revealColor', 'lightColor', 'shadowColor', 'fogColorA', 'fogColorB' ])
            {
                const prop = this.properties[key]
                if(!prop)
                    continue
                if(!prop.overrideValue)
                    prop.overrideValue = prop.value.clone()
                const target = preset[key]
                gsap.to(prop.overrideValue, { r: target.r, g: target.g, b: target.b, duration, ease: 'power2.inOut', overwrite: true })
            }
            for(const key of [ 'revealIntensity', 'electricField', 'temperature', 'lightIntensity', 'fogNearRatio', 'fogFarRatio' ])
            {
                const prop = this.properties[key]
                if(!prop)
                    continue
                if(prop.overrideValue === null)
                    prop.overrideValue = prop.value
                gsap.to(prop, { overrideValue: preset[key], duration, ease: 'power2.inOut', overwrite: true })
            }
            gsap.to(this.override, { progress: targetProgress, duration, ease: 'power2.inOut', overwrite: true })
        }

        if(this.game.map?.texture?.update)
            this.game.map.texture.update()

        if(this.game.achievements)
            this.game.achievements.setProgress('atmosphereShift', this.currentAtmosphere)
    }

    getKeyframesDescriptions()
    {
        if(this.game.debug.active)
        {
            this.debugPanel.addBinding(this, 'duration', { min: 1, max: 60 * 10, step: 1 })

            for(const presetKey in presets)
            {
                const preset = presets[presetKey]
                const presetsDebugPanel = this.debugPanel.addFolder({
                    title: presetKey,
                    expanded: false,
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
                { properties: presets.goldenDay, stop: 0.0 },
                { properties: presets.goldenDay, stop: 0.14 },
                { properties: presets.roseDusk, stop: 0.25 },
                { properties: presets.midnightLab, stop: 0.45 },
                { properties: presets.midnightLab, stop: 0.65 },
                { properties: presets.roseDusk, stop: 0.85 },
            ]
        ]
    }

    getIntervalDescriptions()
    {
        return [
            { name: 'night', start: 0.28, end: 0.72 },
            { name: 'deepNight', start: 0.40, end: 0.65 },
        ]
    }
}