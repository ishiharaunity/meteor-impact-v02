import * as THREE from 'three';

import {
    GRID_SIZE,
    MAP_SIZE
} from '../core/gameState.js';

import {
    occupyArea,
    isAreaOccupied,
    addCollisionRect
} from '../systems/gridSystem.js';

import {
    createGroundMaterial
} from '../systems/materialSystem.js';

import {
    createRockModelInstance
} from '../systems/modelSystem.js';

export function createWorld(scene, gameState) {

    const ground =
        new THREE.Mesh(

            new THREE.PlaneGeometry(
                MAP_SIZE * GRID_SIZE,
                MAP_SIZE * GRID_SIZE
            ),

            createGroundMaterial()
        );

    ground.rotation.x =
        -Math.PI / 2;

    scene.add(ground);

    const gridHelper =
        new THREE.GridHelper(
            MAP_SIZE * GRID_SIZE,
            MAP_SIZE,
            0xffee88,
            0xffee88
        );

    gridHelper.position.y =
        0.01;

    scene.add(gridHelper);

    if (
        gameState.difficulty !== 'easy'
    ) {

        createRandomRocks(scene);
    }

    return {
        ground
    };
}

// =====================================================
// Rocks
// =====================================================

function createRock(
    scene,
    gridX,
    gridZ,
    size
) {

    const worldSize =
        size * GRID_SIZE;

    const rock =
        createRockModelInstance(size);

    rock.position.set(

        gridX * GRID_SIZE +
        worldSize / 2,

        0,

        gridZ * GRID_SIZE +
        worldSize / 2
    );

    scene.add(rock);

    occupyArea(
        gridX,
        gridZ,
        size
    );

    addCollisionRect(
        gridX,
        gridZ,
        size,
        size
    );
}

function createRandomRocks(scene) {

    for (
        let i = 0;
        i < 30;
        i++
    ) {

        const size =
            Math.floor(
                Math.random() * 3
            ) + 1;

        const halfMap =
            Math.floor(
                MAP_SIZE / 2
            );

        const gridX =
            Math.floor(
                Math.random() * MAP_SIZE
            ) - halfMap;

        const gridZ =
            Math.floor(
                Math.random() * MAP_SIZE
            ) - halfMap;

        // 中央周辺には岩を出さない
        if (
            gridX > -4 &&
            gridX < 4 &&
            gridZ > -4 &&
            gridZ < 4
        ) {

            continue;
        }

        if (
            !isAreaOccupied(
                gridX,
                gridZ,
                size
            )
        ) {

            createRock(
                scene,
                gridX,
                gridZ,
                size
            );
        }
    }
}