import { readFileSync } from 'node:fs';

import { expect } from 'chai';
import { version } from 'playcanvas';

import { loadJolt } from './jolt.mjs';
import { adapters, createJoltWorld, findAdapter } from '../src/index.js';
import { compareVersions } from '../src/versions.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const tested = read('./versions.json');

/**
 * @param {Promise} promise - A promise expected to reject.
 * @returns {Promise<string>} The message it rejects with.
 */
const refusal = promise => promise.then(() => 'not refused', error => error.message);

describe('adapters', function () {
    it('orders versions, a prerelease before its release', function () {
        const ordered = ['1.9.0', '1.10.0-beta.2', '1.10.0-beta.10', '1.10.0', '1.10.1', '2.0.0'];
        const shuffled = [3, 0, 5, 2, 4, 1].map(i => ordered[i]);
        expect(shuffled.sort(compareVersions)).to.deep.equal(ordered);
    });

    it('declares only limits that the tests run on', function () {
        for (const adapter of adapters) {
            for (const library of ['playcanvas', 'jolt']) {
                expect(tested[library]).to.include(adapter[library].min);
                expect(tested[library]).to.include(adapter[library].max);
            }
        }
    });

    it('supports the limits and refuses what is past them', function () {
        const [{ playcanvas, jolt }] = adapters;
        expect(findAdapter(playcanvas.min, jolt.min)).to.equal(adapters[0]);
        expect(findAdapter(playcanvas.max, jolt.max)).to.equal(adapters[0]);
        expect(findAdapter('2.22.6', jolt.max)).to.equal(null);
        expect(findAdapter('2.26.0', jolt.max)).to.equal(null);
        expect(findAdapter(playcanvas.max, '1.0.0')).to.equal(null);
        expect(findAdapter(playcanvas.max, '1.1.3')).to.equal(null);
    });

    it('creates a world for the versions installed', async function () {
        const { version: joltVersion } = read('../node_modules/jolt-physics/package.json');
        const world = await createJoltWorld({ Jolt: await loadJolt(), joltVersion });
        expect(world.nativeWorld).to.be.an('object');
        world.destroy();
    });

    it('says which versions are supported when it refuses', async function () {
        const message = await refusal(createJoltWorld({ Jolt: {}, joltVersion: '9.0.0' }));
        expect(message).to.include(`PlayCanvas ${version} with Jolt 9.0.0`).and.include('1.0.1 to 1.1.2');
    });

    it('asks for the Jolt version when it is not given', async function () {
        expect(await refusal(createJoltWorld({ Jolt: {} }))).to.include('joltVersion');
    });

    it('names what a Jolt build lacks', async function () {
        const message = await refusal(createJoltWorld({ Jolt: {}, joltVersion: '1.1.2' }));
        expect(message).to.include('sGetFixedToWorldBody');
    });
});
