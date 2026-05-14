import * as THREE from 'three';

import {
    GRID_SIZE,
    MAP_SIZE,
    TOTAL_TIME
} from '../core/gameState.js';

export function createMeteorShadow(scene) {
    const meteorShadow =
        new THREE.Mesh(
            new THREE.CircleGeometry(1, 64),
            new THREE.MeshBasicMaterial({
                color: 0x000000,
                transparent: true,
                opacity: 0.15
            })
        );

    meteorShadow.rotation.x =
        -Math.PI / 2;

    meteorShadow.position.y = 0.02;

    scene.add(meteorShadow);

    return meteorShadow;
}

export function updateMeteorShadow(
    meteorShadow,
    gameState,
    scene
) {
    const progress =
        1 - (gameState.timeLeft / TOTAL_TIME);

    const startX =
        MAP_SIZE * GRID_SIZE / 4;

    const startZ =
        -MAP_SIZE * GRID_SIZE / 4;

    meteorShadow.position.x =
        startX * (1 - progress);

    meteorShadow.position.z =
        startZ * (1 - progress);

    const startDiameter =
        GRID_SIZE * 1.5;

    const endDiameter =
        MAP_SIZE * GRID_SIZE * 0.75;

    const currentDiameter =
        startDiameter +
        (endDiameter - startDiameter) *
        progress;

    const scale =
        currentDiameter / 2;

    meteorShadow.scale.set(
        scale,
        scale,
        scale
    );

    meteorShadow.material.opacity =
        0.08 + progress * 0.32;

    scene.fog.near =
        80 - progress * 10;

    scene.fog.far =
        220 - progress * 25;
}