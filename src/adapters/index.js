/**
 * Every adapter, with the oldest and newest version of each library it supports, both included.
 * The ends must be versions that `test/versions.json` runs the tests on.
 *
 * An adapter is loaded only when it is picked: it imports names that an unsupported engine may
 * not have, which would otherwise fail before the version could be reported.
 *
 * @typedef {object} Adapter
 * @property {string} id - Its name.
 * @property {{ min: string, max: string }} playcanvas - The PlayCanvas versions.
 * @property {{ min: string, max: string }} jolt - The jolt-physics versions.
 * @property {() => Promise<{ missing: Function, create: Function }>} load - Loads it.
 */

/** @type {Adapter[]} */
const adapters = [
    {
        id: 'pc2-jolt1',
        playcanvas: { min: '2.23.0', max: '2.26.0-beta.5' },
        jolt: { min: '1.0.1', max: '1.1.2' },
        load: () => import('./pc2-jolt1.js')
    }
];

export { adapters };
