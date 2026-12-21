import { Events } from './Events.js'
import { Game } from './Game.js'

// Multiplayer backend intentionally disabled for the standalone portfolio build.
export class Server
{
    constructor()
    {
        this.game = Game.getInstance()
        this.uuid = 'local-offline'
        this.connected = false
        this.initData = null
        this.events = new Events()
        document.documentElement.classList.add('is-server-offline')
    }

    start()
    {
        // Offline mode: no WebSocket connections are opened.
    }

    connect()
    {
        // Offline mode: no-op.
    }

    onReceive()
    {
        // Offline mode: no-op.
    }

    send()
    {
        return false
    }

    decode()
    {
        return null
    }

    encode()
    {
        return null
    }
}
