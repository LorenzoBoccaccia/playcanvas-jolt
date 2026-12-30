import initJolt from 'jolt-physics/wasm';
import {
    AppBase, AppOptions, CameraComponentSystem, CollisionComponentSystem, Color, Entity,
    FILLMODE_FILL_WINDOW, JointComponentSystem, LightComponentSystem, RESOLUTION_AUTO,
    RenderComponentSystem, RigidBodyComponentSystem, StandardMaterial, Vec3, createGraphicsDevice,
    version
} from 'playcanvas';
import { createJoltWorld } from 'playcanvas-jolt';

import { createRagdoll } from './ragdoll.js';

const WALK_SPEED = 4;
const { version: joltVersion } = await (await fetch('../node_modules/jolt-physics/package.json')).json();
const physicsWorld = await createJoltWorld({ Jolt: await initJolt(), joltVersion });

const canvas = document.getElementById('canvas');
const options = new AppOptions();
options.graphicsDevice = await createGraphicsDevice(canvas, { deviceTypes: ['webgl2'] });
options.physicsWorld = physicsWorld;
options.componentSystems = [
    RenderComponentSystem, CameraComponentSystem, LightComponentSystem, CollisionComponentSystem,
    RigidBodyComponentSystem, JointComponentSystem
];

const app = new AppBase(canvas);
app.init(options);
app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
app.setCanvasResolution(RESOLUTION_AUTO);
window.addEventListener('resize', () => app.resizeCanvas());
app.scene.ambientLight = new Color(0.3, 0.3, 0.3);

const material = (r, g, b) => {
    const made = new StandardMaterial();
    made.diffuse = new Color(r, g, b);
    made.update();
    return made;
};
const gray = material(0.7, 0.7, 0.7);
const wood = material(0.75, 0.5, 0.25);
const green = material(0.2, 0.7, 0.4);
const figure = { cloth: material(0.3, 0.5, 0.9), skin: material(0.9, 0.7, 0.55) };

const box = (name, size, position, body, look) => {
    const entity = new Entity(name);
    entity.setPosition(position);
    entity.setLocalScale(size);
    app.root.addChild(entity);
    entity.addComponent('render', { type: 'box', material: look });
    entity.addComponent('collision', { type: 'box', halfExtents: size.clone().mulScalar(0.5) });
    entity.addComponent('rigidbody', body);
    return entity;
};

box('floor', new Vec3(24, 1, 16), new Vec3(0, -0.5, 0), { type: 'static' }, gray);
box('wall', new Vec3(0.2, 2, 6), new Vec3(8, 1, 3), { type: 'static' }, gray);

const light = new Entity('light');
light.addComponent('light', {
    type: 'directional', castShadows: true, shadowDistance: 50, shadowResolution: 2048,
    shadowBias: 0.2, normalOffsetBias: 0.05
});
light.setEulerAngles(45, 30, 0);
app.root.addChild(light);

const camera = new Entity('camera');
camera.addComponent('camera', { clearColor: new Color(0.5, 0.5, 0.8) });
camera.setPosition(0, 8, 16);
camera.lookAt(0, 1, 0);
app.root.addChild(camera);

const walker = new Entity('walker');
walker.setPosition(5, 1, 3);
app.root.addChild(walker);
walker.addComponent('render', { type: 'capsule', material: green });
walker.addComponent('collision', { type: 'capsule', radius: 0.5, height: 2 });
walker.addComponent('rigidbody', { type: 'dynamic', mass: 70, friction: 0, angularFactor: Vec3.ZERO });

const boxes = [];
const dropBoxes = (count) => {
    for (let i = 0; i < count; i++) {
        const at = new Vec3(-6 + (i % 5) * 0.7, 1 + Math.floor(i / 25) * 0.8, -1.4 + (Math.floor(i / 5) % 5) * 0.7);
        boxes.push(box('box', new Vec3(0.6, 0.6, 0.6), at, { type: 'dynamic', mass: 5 }, wood));
    }
};
const ragdolls = [];
const dropRagdoll = () => {
    ragdolls.push(createRagdoll(app, new Vec3((ragdolls.length % 4) * 1.5, 2, -1), figure));
};
dropBoxes(200);
dropRagdoll();
document.getElementById('boxes').onclick = () => dropBoxes(50);
document.getElementById('ragdoll').onclick = dropRagdoll;

const held = new Set();
window.addEventListener('keydown', event => held.add(event.code));
window.addEventListener('keyup', event => held.delete(event.code));
window.addEventListener('blur', () => held.clear());
const axis = (less, more) => more.some(key => held.has(key)) - less.some(key => held.has(key));

// how long the physics takes, averaged over the last frames
let stepTime = 0;
const step = physicsWorld.step;
physicsWorld.step = function (...args) {
    const start = performance.now();
    step.apply(this, args);
    stepTime += (performance.now() - start - stepTime) * 0.05;
};

const stats = document.getElementById('stats');
app.on('update', () => {
    const move = new Vec3(axis(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']), 0,
        axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']));
    move.normalize().mulScalar(WALK_SPEED);
    move.y = walker.rigidbody.linearVelocity.y;
    walker.rigidbody.linearVelocity = move;
    stats.textContent = `PlayCanvas ${version}, Jolt ${joltVersion}: ${boxes.length} boxes, ` +
        `physics ${stepTime.toFixed(2)} ms a frame`;
});
app.start();

// for scripts/browser.mjs
window.demo = { app, boxes, ragdolls, walker, stepTime: () => stepTime };
