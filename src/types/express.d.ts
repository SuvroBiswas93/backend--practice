// export { }
// declare global {
//     namespace Express {
//         interface Request {
//             body: any
//             params: any
//             query: any
//         }
//     }
// }

import { PureAbility } from '@casl/ability';
import { AppAbilityTuple, UserContext } from '../ability';

declare global {
    namespace Express {
        interface Request {
            user?: UserContext;
            ability?: PureAbility<AppAbilityTuple>;
        }
    }
}

export {};
