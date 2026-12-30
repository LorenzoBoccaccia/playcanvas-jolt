# playcanvas-jolt

[Jolt Physics](https://github.com/jrouwe/JoltPhysics.js) for [PlayCanvas](https://github.com/playcanvas/engine),
as a plugin. The engine is used as published. Its rigid body, collision and joint components work as
usual, with Jolt behind them instead of Ammo.

The physics code is that of [playcanvas/engine#9581](https://github.com/playcanvas/engine/pull/9581) by
Will Eastcott, taken out of the engine. If PlayCanvas ships it, use theirs.

The engine's interface for physics backends is marked alpha, so this is experimental too. It is not on npm.

## Use

```sh
npm install github:LorenzoBoccaccia/playcanvas-jolt playcanvas jolt-physics
```

```js
import initJolt from 'jolt-physics/wasm';
import { version as joltVersion } from 'jolt-physics/package.json';
import { AppOptions } from 'playcanvas';
import { createJoltWorld } from 'playcanvas-jolt';

const options = new AppOptions();
options.physicsWorld = await createJoltWorld({ Jolt: await initJolt(), joltVersion });
// set the rest of the options, then app.init(options)
```

The app must list the rigid body, collision and joint component systems, and must load a single copy of
`playcanvas`. The import of `package.json` is for a bundler. Without one, fetch it as
[the demo](demo/demo.js) does.

## Versions

| Adapter | PlayCanvas | jolt-physics |
|---|---|---|
| `pc2-jolt1` | 2.23.0 to 2.26.0-beta.5 | 1.0.1 to 1.1.2 |

An adapter names the oldest and newest version of each library it supports. `createJoltWorld` picks the
one for the versions in use, and refuses with an error when there is none. To try an untested version, name
the adapter: `createJoltWorld({ Jolt, adapter: 'pc2-jolt1' })`.

To support a new release:

1. Add it to `test/versions.json` and run `npm run matrix`.
2. If it passes, raise the adapter's `max` in `src/adapters/index.js`.
3. If it fails, add an adapter for it there, holding only what differs from `src/core`.

## Differences from Ammo

- Fast dynamic bodies do not pass through thin colliders.
- There is no rolling friction.
- Linear and angular factors only lock an axis (0) or leave it free.
- Bodies spin at most about 47 radians a second.
- Contact impulses are estimates.
- Only the single-threaded builds of `jolt-physics` work.

## Develop

- `npm test` runs the tests on the installed versions.
- `npm run matrix` runs them on every pair of versions in `test/versions.json`.
- `npm run demo` serves the demo at http://127.0.0.1:8080/demo/
- `npm run test:browser` plays the demo in Chromium and checks it. It needs `playwright`.

## Licence

[MIT](LICENSE). The files taken from the PlayCanvas engine are copyright PlayCanvas Ltd., also under MIT, and
say so at their top. `playcanvas` (MIT, PlayCanvas Ltd.) and `jolt-physics` (MIT, Jorrit Rouwe) are installed
beside this package and are not part of it, so an app that ships them must keep their own notices.

This project is not affiliated with PlayCanvas or Jolt Physics.
