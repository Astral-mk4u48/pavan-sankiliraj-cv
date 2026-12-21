import * as THREE from 'three/webgpu'
import { InteractivePoints } from '../../InteractivePoints.js'
import socialData from '../../../data/social.js'
import { Area } from './Area.js'

export class SocialArea extends Area
{
    constructor(model)
    {
        super(model)

        this.center = this.references.items.get('center')[0].position

        // Debug
        if(this.game.debug.active)
        {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: 'Contact',
                expanded: false,
            })
        }

        this.hideLegacyProps()
        this.setLinks()
        this.setAchievement()
    }

    hideLegacyProps()
    {
        const legacyKeys = [ 'statue', 'fan', 'onlyFans' ]
        for(const key of legacyKeys)
        {
            const items = this.references.items.get(key)
            if(!items)
                continue

            for(const item of items)
            {
                const obj = item.userData?.object
                if(obj?.physical)
                {
                    if(obj.physical.body)
                    {
                        try { this.game.physics.world.removeRigidBody(obj.physical.body) } catch { /* ignore */ }
                    }
                    const physIdx = this.game.physics.physicals.indexOf(obj.physical)
                    if(physIdx !== -1)
                        this.game.physics.physicals.splice(physIdx, 1)
                    obj.physical.enabled = false
                }

                if(obj)
                {
                    for(const [ listKey, val ] of this.game.objects.list.entries())
                    {
                        if(val === obj)
                            this.game.objects.list.delete(listKey)
                    }
                    if(obj.visual?.object3D)
                    {
                        const hideIdx = this.objects.hideable.indexOf(obj.visual.object3D)
                        if(hideIdx !== -1)
                            this.objects.hideable.splice(hideIdx, 1)
                        obj.visual.object3D.visible = false
                        obj.visual.object3D.removeFromParent()
                    }
                }

                item.visible = false
                item.removeFromParent()
            }
        }
    }

    setLinks()
    {
        const actions = [
            ...socialData.map((link) => ({
                name: link.name === 'Mail' ? 'Email' : link.name,
                align: link.align === 'left' ? InteractivePoints.ALIGN_LEFT : InteractivePoints.ALIGN_RIGHT,
                onInteract: () =>
                {
                    if(window.parent !== window)
                    {
                        const target = link.name.toLowerCase().includes('mail') ? 'email' : 'github'
                        window.parent.postMessage({ type: 'folio-open-contact', target }, window.location.origin)
                    }
                    else if(link.url)
                    {
                        window.open(link.url, '_blank')
                    }
                },
            })),
            {
                name: 'Editorial CV',
                align: InteractivePoints.ALIGN_RIGHT,
                onInteract: () =>
                {
                    if(window.parent !== window)
                        window.parent.postMessage({ type: 'folio-exit-cv' }, window.location.origin)
                },
            },
        ]

        const radius = 5.8
        actions.forEach((entry, i) =>
        {
            const angle = (i / Math.max(1, actions.length - 1)) * Math.PI
            const position = this.center.clone()
            position.x += Math.cos(angle) * radius
            position.y = 1
            position.z -= Math.sin(angle) * radius

            this.game.interactivePoints.create(
                position,
                entry.name,
                entry.align,
                InteractivePoints.STATE_CONCEALED,
                entry.onInteract,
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
}