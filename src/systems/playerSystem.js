import * as THREE from 'three';

import {
    isPlayerPositionBlocked
} from './gridSystem.js';

// =====================================================
// Create Player
// =====================================================

export function createPlayer(scene) {

    const player =
        new THREE.Group();

    player.position.set(
        0,
        0,
        14
    );

    const model =
        createPlayerModel();

    // PCの高さを0.9倍にする
    model.scale.set(
        0.9,
        0.9,
        0.9
    );

    player.add(model);

    scene.add(player);

    return player;
}

// =====================================================
// Player Model
// 外部モデルを使わず、安定した自作モデルを使用
// =====================================================

function createPlayerModel() {

    const group =
        new THREE.Group();

    const bodyMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x445566,
            metalness: 0.35,
            roughness: 0.35
        });

    const darkMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x222833,
            metalness: 0.45,
            roughness: 0.35
        });

    const accentMaterial =
        new THREE.MeshStandardMaterial({
            color: 0xffcc66,
            emissive: 0x442200,
            emissiveIntensity: 0.45,
            metalness: 0.2,
            roughness: 0.35
        });

    const body =
        new THREE.Mesh(
            new THREE.CapsuleGeometry(
                0.75,
                1.5,
                8,
                16
            ),
            bodyMaterial
        );

    body.position.y = 1.6;

    group.add(body);

    const head =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.55,
                20,
                20
            ),
            bodyMaterial
        );

    head.position.y = 2.9;

    group.add(head);

    const visor =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.9,
                0.22,
                0.08
            ),
            accentMaterial
        );

    visor.position.set(
        0,
        2.95,
        -0.5
    );

    group.add(visor);

    const backpack =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.9,
                1.4,
                0.35
            ),
            darkMaterial
        );

    backpack.position.set(
        0,
        1.65,
        0.65
    );

    group.add(backpack);

    const leftArm =
        new THREE.Mesh(
            new THREE.CapsuleGeometry(
                0.18,
                0.9,
                6,
                10
            ),
            darkMaterial
        );

    leftArm.position.set(
        -0.78,
        1.75,
        0
    );

    leftArm.rotation.z =
        Math.PI * 0.12;

    group.add(leftArm);

    const rightArm =
        leftArm.clone();

    rightArm.position.x =
        0.78;

    rightArm.rotation.z =
        -Math.PI * 0.12;

    group.add(rightArm);

    const leftLeg =
        new THREE.Mesh(
            new THREE.CapsuleGeometry(
                0.22,
                0.8,
                6,
                10
            ),
            darkMaterial
        );

    leftLeg.position.set(
        -0.28,
        0.55,
        0
    );

    group.add(leftLeg);

    const rightLeg =
        leftLeg.clone();

    rightLeg.position.x =
        0.28;

    group.add(rightLeg);

    const directionMarker =
        new THREE.Mesh(
            new THREE.ConeGeometry(
                0.25,
                0.7,
                12
            ),
            accentMaterial
        );

    directionMarker.rotation.x =
        -Math.PI / 2;

    directionMarker.position.set(
        0,
        0.15,
        -1.0
    );

    group.add(directionMarker);

    return group;
}

// =====================================================
// Movement with Collision
// =====================================================

export function movePlayer(
    player,
    keys,
    delta
) {

    const speed =
        keys['ShiftLeft']
            ? 18
            : 10;

    const direction =
        new THREE.Vector3();

    if (keys['KeyW']) {

        direction.z -= 1;
    }

    if (keys['KeyS']) {

        direction.z += 1;
    }

    if (keys['KeyA']) {

        direction.x -= 1;
    }

    if (keys['KeyD']) {

        direction.x += 1;
    }

    if (
        direction.lengthSq() === 0
    ) {

        return;
    }

    direction.normalize();

    const moveX =
        direction.x *
        speed *
        delta;

    const moveZ =
        direction.z *
        speed *
        delta;

    const nextX =
        player.position.x + moveX;

    const nextZ =
        player.position.z + moveZ;

    if (
        !isPlayerPositionBlocked(
            nextX,
            player.position.z
        )
    ) {

        player.position.x =
            nextX;
    }

    if (
        !isPlayerPositionBlocked(
            player.position.x,
            nextZ
        )
    ) {

        player.position.z =
            nextZ;
    }
}

// =====================================================
// Rotation
// =====================================================

export function rotatePlayerToPoint(
    player,
    point
) {

    const dx =
        point.x -
        player.position.x;

    const dz =
        point.z -
        player.position.z;

    if (
        Math.abs(dx) < 0.001 &&
        Math.abs(dz) < 0.001
    ) {

        return;
    }

    player.rotation.y =
        Math.atan2(
            dx,
            dz
        ) + Math.PI;
}

// =====================================================
// Camera Follow
// =====================================================

export function updateCameraFollow(
    camera,
    player
) {

    camera.position.x =
        player.position.x;

    camera.position.y =
        player.position.y + 48;

    camera.position.z =
        player.position.z + 12;

    camera.lookAt(
        player.position.x,
        0,
        player.position.z
    );
}