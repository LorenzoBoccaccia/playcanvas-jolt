import { Application, NullGraphicsDevice } from 'playcanvas';
export function createApp() { const c = document.createElement('canvas'); return new Application(c, { graphicsDevice: new NullGraphicsDevice(c) }); }
