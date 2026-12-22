import { Game } from '../../Game.js'
import { BowlingArea } from './BowlingArea.js'
import { CareerArea } from './CareerArea.js'
import { LabArea } from './LabArea.js'
import { LandingArea } from './LandingArea.js'
import { ProjectsArea } from './ProjectsArea.js'
import { SocialArea } from './SocialArea.js'

export class Areas
{
    constructor()
    {
        this.game = Game.getInstance()

        // Keep only Pavan's active portfolio zones; hide leftover areas.
        const list = [
            [ 'bowling', BowlingArea ],
            [ 'career', CareerArea ],
            [ 'lab', LabArea ],
            [ 'landing', LandingArea ],
            [ 'projects', ProjectsArea ],
            [ 'social', SocialArea ],
        ]

        const model = [ ...this.game.resources.areasModel.scene.children ]

        for(const child of model)
        {
            let matched = false
            for(const [ name, AreaClass ] of list)
            {
                if(child.name.startsWith(name))
                {
                    this[name] = new AreaClass(child)
                    matched = true
                    break
                }
            }

            if(!matched)
            {
                child.visible = false
                child.traverse((node) =>
                {
                    node.visible = false
                })
            }
        }
    }
}
