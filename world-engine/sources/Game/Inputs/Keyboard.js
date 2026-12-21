import { Events } from '../Events.js'

export default class Keyboard
{
    constructor()
    {
        this.events = new Events()

        this.pressed = []

        // Trigger up when window loses focus
        window.addEventListener('blur', () =>
        {
            for(const key of this.pressed)
                this.events.trigger('up', [ key ])

            this.pressed = []
        })

        // Key down event
        addEventListener('keydown', (_event) =>
        {
            const active = document.activeElement
            const isEditable = active && typeof active.matches === 'function' && active.matches('input, textarea, [contenteditable]')

            // On input, ignore everything except Escape
            if(isEditable && _event.code !== 'Escape')
                return

            if(!isEditable && (_event.code === 'ArrowUp' || _event.code === 'ArrowDown' || _event.code === 'ArrowLeft' || _event.code === 'ArrowRight' || _event.code === 'Space'))
                _event.preventDefault()

            if(!this.pressed.includes(_event.code))
                this.pressed.push(_event.code)
            if(!this.pressed.includes(_event.key))
                this.pressed.push(_event.key)
            this.events.trigger('down', [ _event.code, _event.key ])
        })

        // Key up event
        addEventListener('keyup', (_event) =>
        {
            // Code
            const indexCode = this.pressed.indexOf(_event.code)

            if(indexCode !== -1)
                this.pressed.splice(indexCode, 1)

            // Key
            const indexKey = this.pressed.indexOf(_event.key)

            if(indexKey !== -1)
                this.pressed.splice(indexKey, 1)

            this.events.trigger('up', [ _event.code, _event.key ])
        })
    }
}
