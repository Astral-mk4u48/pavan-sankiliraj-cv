import { Game } from '../../Game.js'
import { AstralCircuitArea } from './AstralCircuitArea.js'
import { BowlingArea } from './BowlingArea.js'
import { CareerArea } from './CareerArea.js'
import { LabArea } from './LabArea.js'
import { LandingArea } from './LandingArea.js'
import { ProjectsArea } from './ProjectsArea.js'
import { RoboticsOverlookArea } from './RoboticsOverlookArea.js'
import { SocialArea } from './SocialArea.js'

export class Areas
{
    constructor()
    {
        this.game = Game.getInstance()

        // Active portfolio & gameplay zones across the island (Rocket Arena & legacy TV/cookie/toilet removed).
        const list = [
            [ 'bowling', BowlingArea ],
            [ 'career', CareerArea ],
            [ 'circuit', AstralCircuitArea ],
            [ 'lab', LabArea ],
            [ 'landing', LandingArea ],
            [ 'projects', ProjectsArea ],
            [ 'altar', RoboticsOverlookArea ],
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
                    const key = name === 'altar' ? 'overlook' : name
                    this[key] = new AreaClass(child)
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
                child.removeFromParent()
            }
        }
    }
}
