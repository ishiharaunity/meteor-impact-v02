import * as THREE from 'three';

import {
    GRID_SIZE
} from '../core/gameState.js';

import {
    createBuildingMaterial
} from './materialSystem.js';

import {
    createHpBar
} from './healthSystem.js';

import {
    occupyRectArea,
    addCollisionRect,
    addCapitalRect
} from './gridSystem.js';

import {
    damageEnemy
} from './enemySystem.js';

// =====================================================
// Capital + Warning Lamp
// =====================================================

export function createWarningSystem(
    scene,
    gameState
) {

    const capitalGroup =
        new THREE.Group();

    const base =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                16,
                4,
                16
            ),
            createBuildingMaterial('capital')
        );

    base.position.y = 2;
    capitalGroup.add(base);

    const upper =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                10,
                3,
                10
            ),
            new THREE.MeshStandardMaterial({
                color: 0xdde8ff,
                roughness: 0.35,
                metalness: 0.35,
                emissive: 0x111833,
                emissiveIntensity: 0.3
            })
        );

    upper.position.y = 5.5;
    capitalGroup.add(upper);

    const warningTower =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.8,
                0.8,
                9,
                20
            ),
            new THREE.MeshStandardMaterial({
                color: 0x444444,
                metalness: 0.35,
                roughness: 0.55
            })
        );

    warningTower.position.y = 11;
    capitalGroup.add(warningTower);

    const lampMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x550000,
            emissive: 0x220000,
            emissiveIntensity: 0.8
        });

    const warningLamp =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                1.5,
                24,
                24
            ),
            lampMaterial
        );

    warningLamp.position.y = 16;
    capitalGroup.add(warningLamp);

    scene.add(capitalGroup);

    occupyRectArea(
        -2,
        -2,
        4,
        4
    );

    addCollisionRect(
        -2,
        -2,
        4,
        4
    );

    addCapitalRect(
        -2,
        -2,
        4,
        4
    );

    const warningLight =
        new THREE.PointLight(
            0xff0000,
            0,
            500
        );

    warningLight.position.set(
        0,
        18,
        0
    );

    scene.add(warningLight);

    const capitalTarget = {
        type: 'capital',
        name: '首都',
        object: capitalGroup,
        hp: 500,
        maxHp: 500,
        destroyed: false,
        color: 0x99bbff,

        gridX: -2,
        gridZ: -2,
        tileWidth: 4,
        tileDepth: 4,

        attackCooldown: 0,
        attackDamage: 20,
        attackInterval: 1.2,
        attackRange: GRID_SIZE * 4,

        hpBar: createHpBar(
            scene,
            capitalGroup,
            500,
            18
        )
    };

    gameState.capital =
        capitalTarget;

    gameState.defenseTargets.push(
        capitalTarget
    );

    return {
        warningLight,
        lampMaterial,
        warningLamp,
        capitalTarget
    };
}

// =====================================================
// Warning Update
// =====================================================

export function updateWarningSystem(
    warningSystem,
    gameState,
    scene
) {

    const {
        warningLight,
        lampMaterial,
        warningLamp
    } = warningSystem;

    if (
        gameState.raidTimer <= 10 ||
        gameState.inRaid
    ) {

        const pulse =
            Math.sin(
                performance.now() * 0.018
            ) * 0.5 + 0.5;

        warningLight.intensity =
            25 * pulse;

        lampMaterial.emissive.setRGB(
            1.0 * pulse,
            0,
            0
        );

        warningLamp.scale.set(
            1 + pulse * 0.25,
            1 + pulse * 0.25,
            1 + pulse * 0.25
        );

        scene.background =
            new THREE.Color(
                0.48 + pulse * 0.14,
                0.14,
                0.14
            );

        scene.fog.color =
            new THREE.Color(
                0.58 + pulse * 0.14,
                0.15,
                0.15
            );

    } else {

        warningLight.intensity = 0;

        lampMaterial.emissive.setRGB(
            0.15,
            0,
            0
        );

        warningLamp.scale.set(
            1,
            1,
            1
        );

        scene.background =
            new THREE.Color(
                0x87ceeb
            );

        scene.fog.color =
            new THREE.Color(
                0xaac4d6
            );
    }
}

// =====================================================
// Capital Defense
// =====================================================

export function updateCapitalDefense(
    warningSystem,
    gameState,
    scene,
    delta
) {

    const capital =
        warningSystem.capitalTarget;

    if (
        !capital ||
        capital.destroyed ||
        !gameState.inRaid
    ) {

        return;
    }

    capital.attackCooldown -=
        delta;

    if (
        capital.attackCooldown > 0
    ) {

        return;
    }

    const target =
        findPriorityEnemy(
            capital,
            gameState
        );

    if (!target) {

        return;
    }

    capital.attackCooldown =
        capital.attackInterval;

    fireBeam(
        scene,
        warningSystem.warningLamp,
        target.object
    );

    const start =
        new THREE.Vector3();

    warningSystem.warningLamp.getWorldPosition(
        start
    );

    // ダメージは選ばれた敵1体にのみ適用
    damageEnemy(
        scene,
        target,
        capital.attackDamage,
        start
    );
}

function findPriorityEnemy(
    capital,
    gameState
) {

    let selected = null;
    let selectedDistance = Infinity;

    const capitalPos =
        capital.object.position;

    for (
        const enemy of gameState.enemies
    ) {

        if (
            enemy.destroyed ||
            enemy.dying ||
            enemy.removed
        ) {

            continue;
        }

        const distance =
            capitalPos.distanceTo(
                enemy.object.position
            );

        if (
            distance >
            capital.attackRange
        ) {

            continue;
        }

        if (
            !selected
        ) {

            selected = enemy;
            selectedDistance = distance;
            continue;
        }

        if (
            distance < selectedDistance
        ) {

            selected = enemy;
            selectedDistance = distance;
            continue;
        }

        // 同じ距離ならHPが低い敵を優先
        if (
            Math.abs(distance - selectedDistance) < 0.001 &&
            enemy.hp < selected.hp
        ) {

            selected = enemy;
            selectedDistance = distance;
        }
    }

    return selected;
}

function fireBeam(
    scene,
    lamp,
    target
) {

    const start =
        new THREE.Vector3();

    lamp.getWorldPosition(start);

    const end =
        target.position.clone();

    end.y += 1.8;

    const direction =
        new THREE.Vector3()
            .subVectors(
                end,
                start
            );

    const length =
        direction.length();

    const geometry =
        new THREE.CylinderGeometry(
            0.08,
            0.08,
            length,
            8
        );

    const material =
        new THREE.MeshBasicMaterial({
            color: 0xff3333,
            transparent: true,
            opacity: 0.85
        });

    const beam =
        new THREE.Mesh(
            geometry,
            material
        );

    const midpoint =
        new THREE.Vector3()
            .addVectors(
                start,
                end
            )
            .multiplyScalar(0.5);

    beam.position.copy(
        midpoint
    );

    beam.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );

    scene.add(beam);

    setTimeout(() => {

        scene.remove(beam);

        geometry.dispose();
        material.dispose();

    }, 120);
}