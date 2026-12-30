// Plays the demo in a real browser and checks what its physics did.
// Usage: npm run test:browser [-- screenshot.png]   (needs playwright; BROWSER_CHANNEL=chrome uses
// the Chrome installed on the machine)
import { createRequire } from 'node:module';

import { context } from 'esbuild';

const { chromium } = createRequire(import.meta.url)('playwright');

const files = await context({});
const { port } = await files.serve({ servedir: '.', host: '127.0.0.1', port: 0 });
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
let failed = false;
const check = (what, ok, detail) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}: ${detail}`);
    failed ||= !ok;
};

try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => message.type() === 'error' && errors.push(message.text()));
    await page.goto(`http://127.0.0.1:${port}/demo/index.html`);
    await page.waitForFunction(() => window.demo, null, { timeout: 30000 })
    .catch(() => { throw new Error(`the demo did not start: ${errors.join('; ')}`); });

    // walk right, into the wall whose near face is at x = 7.9
    await page.keyboard.down('KeyD');
    await page.waitForFunction(() => window.demo.boxes.every(b => !b.rigidbody.isActive()), null, { timeout: 60000 })
    .catch(() => {});
    const seen = await page.evaluate(() => {
        const { boxes, ragdolls, walker } = window.demo;
        const parts = ragdolls[0].children.filter(e => e.rigidbody).map(e => e.getPosition());
        return {
            awake: boxes.filter(b => b.rigidbody.isActive()).length,
            lowest: Math.min(...boxes.map(b => b.getPosition().y)),
            ragdollLow: Math.min(...parts.map(p => p.y)),
            ragdollSpan: Math.max(...parts.map(p => p.distance(parts[0]))),
            walker: walker.getPosition().toArray()
        };
    });
    await page.keyboard.up('KeyD');
    check('the boxes come to rest', seen.awake === 0, `${seen.awake} still moving`);
    check('no box sinks into the floor', seen.lowest > 0.28, `lowest centre at ${seen.lowest.toFixed(3)} m`);
    check('the ragdoll lies on the floor', seen.ragdollLow > 0.03, `lowest part at ${seen.ragdollLow.toFixed(3)} m`);
    check('the ragdoll holds together', seen.ragdollSpan < 1.2, `${seen.ragdollSpan.toFixed(2)} m from pelvis to its furthest part`);
    check('the capsule walks and the wall stops it', Math.abs(seen.walker[0] - 7.4) < 0.05,
        `at ${seen.walker.map(v => v.toFixed(2)).join(', ')}`);
    check('no errors', errors.length === 0, errors.join('; ') || 'none');
    await page.waitForTimeout(3000);
    const stepTime = await page.evaluate(() => window.demo.stepTime());
    console.log(`      physics with everything at rest: ${stepTime.toFixed(2)} ms a frame`);
    if (process.argv[2]) {
        await page.screenshot({ path: process.argv[2] });
    }
} finally {
    await browser.close();
    await files.dispose();
}
process.exitCode = failed ? 1 : 0;
