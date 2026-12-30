import { JoltPhysicsWorld } from '../core/jolt-physics-world.js';

/**
 * @param {object} Jolt - The initialized Jolt module.
 * @returns {string[]} What the core needs of Jolt that this build does not have.
 */
function missing(Jolt) {
    const needed = {
        'JoltInterface': Jolt.JoltInterface,
        'JoltInterface.sGetFixedToWorldBody': Jolt.JoltInterface?.prototype.sGetFixedToWorldBody,
        'ObjectLayerPairFilterMask': Jolt.ObjectLayerPairFilterMask,
        'BroadPhaseLayerInterfaceMask': Jolt.BroadPhaseLayerInterfaceMask,
        'getPointer': Jolt.getPointer
    };
    return Object.keys(needed).filter(name => typeof needed[name] !== 'function');
}

/**
 * @param {object} Jolt - The initialized Jolt module.
 * @returns {JoltPhysicsWorld} The physics world.
 */
function create(Jolt) {
    return new JoltPhysicsWorld(Jolt);
}

export { create, missing };
