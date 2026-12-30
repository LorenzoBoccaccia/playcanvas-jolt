// Copyright (c) 2011-2026 PlayCanvas Ltd. MIT License, see LICENSE.
// Adapted from the ragdoll example of playcanvas/engine.

import { Entity, JOINTTYPE_BALL, JOINTTYPE_HINGE, Vec2, Vec3 } from 'playcanvas';

/**
 * Builds a T-posed ragdoll with its feet at the root's origin. Its proportions and joint limits
 * are those of the ragdoll example of the PlayCanvas engine.
 *
 * @param {import('playcanvas').AppBase} app - The application.
 * @param {Vec3} position - Where its feet are.
 * @param {object} materials - The materials of its clothes and skin.
 * @returns {Entity} The ragdoll.
 */
function createRagdoll(app, position, { cloth, skin }) {
    const root = new Entity('ragdoll');
    root.setPosition(position);
    app.root.addChild(root);

    const part = (name, size, at, mass, material) => {
        const entity = new Entity(name);
        entity.setLocalPosition(...at);
        entity.setLocalScale(...size);
        root.addChild(entity);
        entity.addComponent('render', { type: 'box', material });
        entity.addComponent('collision', { type: 'box', halfExtents: new Vec3(...size).mulScalar(0.5) });
        entity.addComponent('rigidbody', { type: 'dynamic', mass, linearDamping: 0.05, angularDamping: 0.1 });
        return entity;
    };
    const joint = (at, roll, data) => {
        const entity = new Entity('joint');
        entity.setLocalPosition(...at);
        entity.setLocalEulerAngles(0, 0, roll);
        root.addChild(entity);
        entity.addComponent('joint', { enableLimits: true, ...data });
    };
    const ball = (entityA, entityB, swingLimitY, swingLimitZ, twistLimit) => {
        return { type: JOINTTYPE_BALL, entityA, entityB, swingLimitY, swingLimitZ, twistLimit };
    };
    const hinge = (entityA, entityB, low, high) => {
        return { type: JOINTTYPE_HINGE, entityA, entityB, limits: new Vec2(low, high) };
    };

    const pelvis = part('pelvis', [0.34, 0.2, 0.2], [0, 0.9, 0], 8, cloth);
    const torso = part('torso', [0.36, 0.46, 0.22], [0, 1.26, 0], 10, cloth);
    const head = part('head', [0.22, 0.24, 0.24], [0, 1.66, 0], 3, skin);
    joint([0, 1.02, 0], 90, ball(torso, pelvis, 20, 20, 15));
    joint([0, 1.52, 0], 90, ball(head, torso, 35, 35, 60));

    for (const side of [-1, 1]) {
        const thigh = part('thigh', [0.13, 0.38, 0.13], [side * 0.11, 0.6, 0], 4, cloth);
        const shin = part('shin', [0.12, 0.38, 0.12], [side * 0.11, 0.2, 0], 2.5, skin);
        joint([side * 0.11, 0.8, 0], -90, ball(thigh, pelvis, 30, 70, 20));
        joint([side * 0.11, 0.4, 0], 0, hinge(shin, thigh, 0, 140));

        const upperArm = part('upper-arm', [0.28, 0.12, 0.12], [side * 0.36, 1.4, 0], 1.5, skin);
        const forearm = part('forearm', [0.28, 0.11, 0.11], [side * 0.66, 1.4, 0], 1, skin);
        joint([side * 0.21, 1.4, 0], side < 0 ? 180 : 0, ball(upperArm, torso, 80, 80, 30));
        joint([side * 0.51, 1.4, 0], 90, hinge(forearm, upperArm, ...(side < 0 ? [0, 140] : [-140, 0])));
    }
    return root;
}

export { createRagdoll };
