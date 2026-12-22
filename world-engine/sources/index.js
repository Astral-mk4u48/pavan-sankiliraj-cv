import './threejs-override.js'
import { Game } from './Game/Game.js'
import consoleLog from './data/consoleLog.js'

if(import.meta.env.VITE_LOG)
    console.log(...consoleLog)

const game = new Game()
if(import.meta.env.VITE_GAME_PUBLIC)
    window.game = game

// Keep keyboard focus inside the iframe whenever the user clicks on the canvas.
window.addEventListener('pointerdown', () =>
{
    window.focus()
})

// Forward [T] hotkey from iframe to parent to open astral-node terminal.
window.addEventListener('keydown', (event) =>
{
    if(event.code === 'KeyT' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey)
    {
        if(game.reveal && game.reveal.step >= 1 && game.modals?.state !== 1 && game.menu?.state !== 1)
        {
            event.preventDefault()
            if(window.parent !== window)
                window.parent.postMessage({ type: 'folio-open-terminal' }, window.location.origin)
        }
    }
})

// Parent <-> iframe postMessage bridge for HUD controls, teleport, and audio.
window.addEventListener('message', (event) =>
{
    if(event.origin !== window.location.origin)
        return

    const data = event.data
    if(!data || typeof data !== 'object')
        return

    if(data.type === 'folio-focus')
    {
        window.focus()
    }
    else if(data.type === 'folio-start')
    {
        if(game.reveal)
            game.reveal.startExperience()
        window.focus()
    }
    else if(data.type === 'folio-reset')
    {
        game.world?.areas?.circuit?.cancelLap?.()
        if(game.player && game.physicalVehicle)
        {
            if(game.reveal && game.reveal.step < 1)
                game.reveal.startExperience()
            game.player.respawn()
        }
        window.focus()
    }
    else if(data.type === 'folio-teleport' && typeof data.waypoint === 'string')
    {
        if(game.reveal && game.reveal.step < 1)
            game.reveal.startExperience()

        game.world?.areas?.circuit?.cancelLap?.()

        if(game.modals?.state === 1)
            game.modals.close()
        if(game.menu?.state === 1)
            game.menu.close()

        if(game.world?.areas?.projects?.state === 3)
            game.world.areas.projects.close()
        if(game.world?.areas?.lab?.state === 3)
            game.world.areas.lab.close()

        if(game.player && game.respawns?.getByName(data.waypoint))
            game.player.respawn(data.waypoint)

        window.focus()
    }
    else if(data.type === 'folio-cancel-lap')
    {
        game.world?.areas?.circuit?.cancelLap?.('Timer cancelled.')
        window.focus()
    }
    else if(data.type === 'folio-request-pos')
    {
        if(game.player?.position && window.parent !== window)
        {
            const p = game.player.position
            window.parent.postMessage({
                type: 'folio-player-pos',
                x: p.x,
                y: p.y,
                z: p.z,
            }, window.location.origin)
        }
    }
    else if(data.type === 'folio-flip-upright')
    {
        if(game.player)
            game.player.flipUprightInPlace()
        window.focus()
    }
    else if(data.type === 'folio-set-atmosphere' && typeof data.preset === 'string')
    {
        if(game.dayCycles?.setAtmosphere)
            game.dayCycles.setAtmosphere(data.preset)
        window.focus()
    }
    else if(data.type === 'folio-set-paint' && typeof data.preset === 'string')
    {
        if(game.world?.visualVehicle?.setPaintPreset)
            game.world.visualVehicle.setPaintPreset(data.preset)
        window.focus()
    }
    else if(data.type === 'folio-open-map')
    {
        if(game.reveal && game.reveal.step < 1)
            game.reveal.startExperience()
        if(game.menu?.state === 1)
            game.menu.close()
        if(game.modals)
            game.modals.open('map')
    }
    else if(data.type === 'folio-open-menu')
    {
        if(game.reveal && game.reveal.step < 1)
            game.reveal.startExperience()
        if(game.modals?.state === 1)
            game.modals.close()
        if(game.menu)
            game.menu.open(typeof data.tab === 'string' ? data.tab : null)
    }
    else if(data.type === 'folio-request-state')
    {
        game.achievements?.emitState?.()
        game.world?.dataShards?.emitState?.()
        game.world?.areas?.circuit?.emitState?.()
        if(window.parent !== window && game.physicalVehicle)
        {
            window.parent.postMessage({
                type: 'folio-boost-state',
                overdrive: Boolean(game.physicalVehicle.overdrive),
                lowGravity: Boolean(game.physicalVehicle.lowGravity),
            }, window.location.origin)
        }
    }
    else if(data.type === 'folio-achievement' && typeof data.name === 'string')
    {
        game.achievements?.setProgress?.(data.name, data.value ?? 1)
    }
    else if(data.type === 'folio-toggle-boost')
    {
        if(game.physicalVehicle?.setOverdrive)
        {
            const next = typeof data.active === 'boolean' ? data.active : !game.physicalVehicle.overdrive
            game.physicalVehicle.setOverdrive(next)
            if(window.parent !== window)
            {
                window.parent.postMessage({
                    type: 'folio-boost-state',
                    overdrive: Boolean(game.physicalVehicle.overdrive),
                    lowGravity: Boolean(game.physicalVehicle.lowGravity),
                }, window.location.origin)
            }
        }
    }
    else if(data.type === 'folio-toggle-gravity')
    {
        if(game.physicalVehicle?.setLowGravity)
        {
            const next = typeof data.active === 'boolean' ? data.active : !game.physicalVehicle.lowGravity
            game.physicalVehicle.setLowGravity(next)
            if(window.parent !== window)
            {
                window.parent.postMessage({
                    type: 'folio-boost-state',
                    overdrive: Boolean(game.physicalVehicle.overdrive),
                    lowGravity: Boolean(game.physicalVehicle.lowGravity),
                }, window.location.origin)
            }
        }
    }
    else if(data.type === 'folio-set-muted')
    {
        if(game.audio?.mute)
        {
            if(data.muted)
                game.audio.mute.activate()
            else
                game.audio.mute.deactivate()
        }
    }
})
