import * as THREE from 'three';

import {
    removeOccupiedRect,
    removeCollisionRect
} from './gridSystem.js';

// =====================================================
// HP Bar
// =====================================================

export function createHpBar(
    scene,
    targetObject,
    maxHp,
    heightOffset = 6
) {

    const group =
        new THREE.Group();

    // 水平固定表示。カメラやプレイヤー方向へ回転させない。
    group.rotation.x =
        -Math.PI / 2;

    const bg =
        new THREE.Mesh(
            new THREE.PlaneGeometry(4, 0.35),
            new THREE.MeshBasicMaterial({
                color: 0x111111,
                transparent: true,
                opacity: 0.75,
                depthWrite: false
            })
        );

    const fill =
        new THREE.Mesh(
            new THREE.PlaneGeometry(3.8, 0.22),
            new THREE.MeshBasicMaterial({
                color: 0x44ff66,
                transparent: true,
                opacity: 0.95,
                depthWrite: false
            })
        );

    fill.position.z = 0.01;
    fill.position.x = 0;

    group.add(bg);
    group.add(fill);

    group.visible = false;

    scene.add(group);

    return {
        group,
        fill,
        targetObject,
        maxHp,
        heightOffset
    };
}

export function updateHpBar(
    hpBar,
    currentHp
) {

    if (!hpBar) return;

    const ratio =
        Math.max(
            0,
            Math.min(
                1,
                currentHp / hpBar.maxHp
            )
        );

    hpBar.group.visible =
        ratio < 1 && ratio > 0;

    hpBar.fill.scale.x = ratio;

    hpBar.fill.position.x =
        -1.9 * (1 - ratio);

    hpBar.group.position.copy(
        hpBar.targetObject.position
    );

    hpBar.group.position.y +=
        hpBar.heightOffset;

    // 回転固定
    hpBar.group.rotation.x =
        -Math.PI / 2;

    hpBar.group.rotation.y = 0;
    hpBar.group.rotation.z = 0;

    if (ratio < 0.35) {

        hpBar.fill.material.color.set(
            0xff4444
        );

    } else if (ratio < 0.65) {

        hpBar.fill.material.color.set(
            0xffcc44
        );

    } else {

        hpBar.fill.material.color.set(
            0x44ff66
        );
    }
}

export function removeHpBar(
    scene,
    hpBar
) {

    if (!hpBar) return;

    scene.remove(
        hpBar.group
    );
}

// =====================================================
// Damage Shake
// =====================================================

function startDamageShake(target) {

    if (
        target.isShaking
    ) {

        return;
    }

    target.isShaking = true;
    target.shakeTimer = 0;
    target.shakeDuration = 0.28;

    target.shakeBasePosition =
        target.object.position.clone();
}

function updateDamageShake(
    target,
    delta
) {

    if (
        !target.isShaking ||
        target.destroyed
    ) {

        return;
    }

    target.shakeTimer +=
        delta;

    const progress =
        target.shakeTimer /
        target.shakeDuration;

    if (
        progress >= 1
    ) {

        target.object.position.copy(
            target.shakeBasePosition
        );

        target.isShaking = false;
        target.shakeTimer = 0;

        return;
    }

    const shakePower =
        (1 - progress) * 0.35;

    const offset =
        Math.sin(
            progress *
            Math.PI *
            8
        ) * shakePower;

    target.object.position.x =
        target.shakeBasePosition.x +
        offset;
}

// =====================================================
// Collapse Effect
// =====================================================

export function createCollapseEffect(
    scene,
    position,
    color = 0x888888
) {

    for (
        let i = 0;
        i < 10;
        i++
    ) {

        const debris =
            new THREE.Mesh(
                new THREE.BoxGeometry(
                    0.6,
                    0.6,
                    0.6
                ),
                new THREE.MeshStandardMaterial({
                    color
                })
            );

        debris.position.set(
            position.x +
            (Math.random() - 0.5) * 4,
            0.3 + Math.random() * 2,
            position.z +
            (Math.random() - 0.5) * 4
        );

        debris.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );

        scene.add(debris);

        setTimeout(() => {

            scene.remove(debris);

        }, 1200);
    }
}

// =====================================================
// Damage
// =====================================================

export function damageTarget(
    target,
    amount,
    scene
) {

    if (
        !target ||
        target.destroyed
    ) {

        return false;
    }

    target.hp -= amount;

    if (
        target.hp > 0
    ) {

        startDamageShake(target);

        return false;
    }

    target.hp = 0;

    destroyTarget(
        target,
        scene
    );

    return true;
}

export function destroyTarget(
    target,
    scene
) {

    if (
        !target ||
        target.destroyed
    ) {

        return;
    }

    target.destroyed = true;

    if (
        target.shakeBasePosition
    ) {

        target.object.position.copy(
            target.shakeBasePosition
        );
    }

    createCollapseEffect(
        scene,
        target.object.position,
        target.color ?? 0x888888
    );

    if (
        target.gridX !== undefined &&
        target.gridZ !== undefined &&
        target.tileWidth !== undefined &&
        target.tileDepth !== undefined
    ) {

        removeOccupiedRect(
            target.gridX,
            target.gridZ,
            target.tileWidth,
            target.tileDepth
        );

        removeCollisionRect(
            target.gridX,
            target.gridZ,
            target.tileWidth,
            target.tileDepth
        );
    }

    scene.remove(
        target.object
    );

    removeHpBar(
        scene,
        target.hpBar
    );
}

export function updateAllHpBars(
    gameState,
    camera,
    delta = 0
) {

    for (
        const target of gameState.defenseTargets
    ) {

        if (
            target.destroyed
        ) {

            continue;
        }

        updateDamageShake(
            target,
            delta
        );

        updateHpBar(
            target.hpBar,
            target.hp
        );
    }

    for (
        const enemy of gameState.enemies
    ) {

        if (
            enemy.removed
        ) {

            continue;
        }

        updateHpBar(
            enemy.hpBar,
            enemy.hp
        );
    }
}