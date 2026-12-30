import { version as engineVersion } from 'playcanvas';

import { adapters } from './adapters/index.js';
import { inRange, parse } from './versions.js';

const describe = ({ min, max }) => `${min} to ${max}`;

/**
 * Finds the adapter for a pair of versions.
 *
 * @param {string} playcanvas - The PlayCanvas version.
 * @param {string} jolt - The jolt-physics version.
 * @param {import('./adapters/index.js').Adapter[]} [from] - The adapters to pick from.
 * @returns {import('./adapters/index.js').Adapter|null} The adapter, or null if none supports both.
 */
function findAdapter(playcanvas, jolt, from = adapters) {
    return from.find(a => inRange(playcanvas, a.playcanvas) && inRange(jolt, a.jolt)) ?? null;
}

/**
 * Creates the Jolt physics world for the PlayCanvas and Jolt versions in use, to pass as
 * `AppOptions#physicsWorld`.
 *
 * @param {object} options - The options.
 * @param {object} options.Jolt - The initialized jolt-physics module (a single-threaded build).
 * @param {string} options.joltVersion - The version of jolt-physics it came from. The module does
 * not carry it, so take it from `jolt-physics/package.json`.
 * @param {string} [options.adapter] - The id of an adapter to use whatever the versions are, to
 * try versions that are not supported yet.
 * @returns {Promise<import('playcanvas').PhysicsWorld>} The physics world.
 */
async function createJoltWorld({ Jolt, joltVersion, adapter: forced }) {
    let adapter;
    if (forced) {
        adapter = adapters.find(a => a.id === forced);
        if (!adapter) {
            throw new Error(`playcanvas-jolt: there is no adapter "${forced}".`);
        }
    } else {
        if (!parse(joltVersion)) {
            throw new Error('playcanvas-jolt: pass the version of jolt-physics as joltVersion.');
        }
        adapter = findAdapter(engineVersion, joltVersion);
        if (!adapter) {
            const known = adapters.map((a) => {
                return `${a.id}: PlayCanvas ${describe(a.playcanvas)} with Jolt ${describe(a.jolt)}`;
            });
            throw new Error(`playcanvas-jolt: no adapter supports PlayCanvas ${engineVersion} with ` +
                `Jolt ${joltVersion}. Supported: ${known.join('; ')}.`);
        }
    }

    const { create, missing } = await adapter.load();
    const absent = missing(Jolt);
    if (absent.length) {
        throw new Error(`playcanvas-jolt: this Jolt build lacks ${absent.join(', ')}.`);
    }
    return create(Jolt);
}

export { adapters, createJoltWorld, findAdapter };
