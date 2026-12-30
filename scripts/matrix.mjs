// Runs the tests on every pair of versions in test/versions.json, four at a time.
// Usage: npm run matrix
import { execFile, execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const work = join(root, '.matrix');
const versions = JSON.parse(readFileSync(join(root, 'test/versions.json')));

mkdirSync(work, { recursive: true });
writeFileSync(join(work, 'package.json'), '{"private":true}');
execFileSync('npm', [
    'install', '--no-audit', '--no-fund', '--silent',
    ...versions.playcanvas.map(v => `playcanvas-${v}@npm:playcanvas@${v}`),
    ...versions.jolt.map(v => `jolt-${v}@npm:jolt-physics@${v}`)
], { cwd: work, stdio: 'inherit' });

const link = (from, to) => symlinkSync(from, to, 'junction');

function run([playcanvas, jolt]) {
    const cell = join(work, 'cells', `${playcanvas}_${jolt}`);
    rmSync(cell, { recursive: true, force: true });
    mkdirSync(join(cell, 'node_modules'), { recursive: true });
    for (const name of ['src', 'test', 'package.json']) {
        cpSync(join(root, name), join(cell, name), { recursive: true });
    }
    for (const name of ['chai', 'jsdom', 'sinon']) {
        link(join(root, 'node_modules', name), join(cell, 'node_modules', name));
    }
    link(join(work, 'node_modules', `playcanvas-${playcanvas}`), join(cell, 'node_modules/playcanvas'));
    link(join(work, 'node_modules', `jolt-${jolt}`), join(cell, 'node_modules/jolt-physics'));

    const args = [join(root, 'node_modules/mocha/bin/mocha.js'), '--expose-gc', '--exit', 'test/*.test.mjs'];
    return new Promise((done) => {
        execFile(process.execPath, args, { cwd: cell, timeout: 120000 }, (error, stdout, stderr) => {
            const count = /(\d+) passing/.exec(stdout)?.[1] ?? 0;
            console.log(`${error ? 'FAIL' : 'ok  '}  PlayCanvas ${playcanvas}  Jolt ${jolt}  ${count} passing`);
            if (error) {
                console.log(stdout.slice(stdout.indexOf(' failing') - 5), stderr);
            }
            done(!error);
        });
    });
}

const cells = versions.playcanvas.flatMap(p => versions.jolt.map(j => [p, j]));
let failed = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
    while (cells.length) {
        if (!await run(cells.shift())) failed++;
    }
}));
process.exitCode = failed ? 1 : 0;
