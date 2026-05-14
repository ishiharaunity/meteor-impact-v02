import * as THREE from 'three';

import {
    GRID_SIZE,
    MAP_SIZE,
    RAID_INTERVAL
} from '../core/gameState.js';

import {
    createBuildingMaterial
} from './materialSystem.js';

import {
    createHpBar,
    updateHpBar,
    removeHpBar,
    damageTarget
} from './healthSystem.js';

import {
    isEnemyPositionBlocked
} from './gridSystem.js';

import {
    createZombieModelInstance
} from './modelSystem.js';

// =====================================================
// Enemy Constants
// =====================================================

const ZOMBIE_HP = 60;
const ZOMBIE_SPEED = 2.904;

const ZOMBIE_ATTACK_RANGE = GRID_SIZE * 0.5;
const ZOMBIE_ATTACK_DAMAGE = 10;
const ZOMBIE_ATTACK_COOLDOWN = 1.0;
const ZOMBIE_COLLISION_RADIUS = 0.9;

const ENEMY_DEAD_LINGER_TIME = 2.0;

// =====================================================
// Raid Control
// =====================================================

export function updateRaidSystem(
    scene,
    gameState,
    delta,
    camera
) {

    if (gameState.gameOver) {

        return;
    }

    if (!gameState.inRaid) {

        gameState.raidTimer -= delta;

        if (gameState.raidTimer <= 0) {

            startRaid(
                scene,
                gameState
            );
        }

    } else {

        updateEnemies(
            scene,
            gameState,
            delta,
            camera
        );

        resolveEnemyCollisions(
            gameState
        );

        const combatEnemies =
            gameState.enemies.filter(
                (enemy) =>
                    !enemy.destroyed &&
                    !enemy.dying &&
                    !enemy.removed
            );

        if (combatEnemies.length === 0) {

            gameState.inRaid = false;

            gameState.raidTimer =
                RAID_INTERVAL;
        }

        gameState.enemies =
            gameState.enemies.filter(
                (enemy) => !enemy.removed
            );
    }
}

// =====================================================
// Raid Start
// =====================================================

function startRaid(
    scene,
    gameState
) {

    gameState.inRaid = true;

    gameState.waveCount++;

    const groupCount =
        getGroupCountForWave(
            gameState.waveCount
        );

    for (
        let group = 0;
        group < groupCount;
        group++
    ) {

        const spawn =
            getSafeRandomSpawnPoint();

        for (
            let i = 0;
            i < 3;
            i++
        ) {

            const offset =
                new THREE.Vector3(
                    (Math.random() - 0.5) * 4,
                    0,
                    (Math.random() - 0.5) * 4
                );

            const spawnPosition =
                findSafeNearbySpawnPoint(
                    spawn.clone().add(offset)
                );

            createZombie(
                scene,
                gameState,
                spawnPosition
            );
        }
    }

    if (gameState.waveCount === 3) {

        createChimera(
            scene,
            gameState,
            getSafeRandomSpawnPoint()
        );
    }

    if (gameState.waveCount === 5) {

        for (
            let i = 0;
            i < 3;
            i++
        ) {

            createChimera(
                scene,
                gameState,
                getSafeRandomSpawnPoint()
            );
        }
    }
}

function getGroupCountForWave(wave) {

    if (wave === 1) return 1;
    if (wave === 2) return 2;
    if (wave === 3) return 2;
    if (wave === 4) return 3;
    if (wave === 5) return 3;

    return 3 + Math.floor((wave - 5) / 2);
}

// =====================================================
// Spawn Position
// =====================================================

function getSafeRandomSpawnPoint() {

    for (
        let i = 0;
        i < 80;
        i++
    ) {

        const point =
            getRandomSpawnPoint();

        if (
            !isEnemyPositionBlocked(
                point.x,
                point.z,
                ZOMBIE_COLLISION_RADIUS
            )
        ) {

            return point;
        }
    }

    return getRandomSpawnPoint();
}

function findSafeNearbySpawnPoint(basePoint) {

    if (
        !isEnemyPositionBlocked(
            basePoint.x,
            basePoint.z,
            ZOMBIE_COLLISION_RADIUS
        )
    ) {

        return basePoint;
    }

    for (
        let i = 0;
        i < 24;
        i++
    ) {

        const angle =
            Math.random() * Math.PI * 2;

        const radius =
            2 + Math.random() * 8;

        const point =
            new THREE.Vector3(
                basePoint.x + Math.cos(angle) * radius,
                0,
                basePoint.z + Math.sin(angle) * radius
            );

        if (
            !isEnemyPositionBlocked(
                point.x,
                point.z,
                ZOMBIE_COLLISION_RADIUS
            )
        ) {

            return point;
        }
    }

    return getSafeRandomSpawnPoint();
}

function getRandomSpawnPoint() {

    const half =
        MAP_SIZE * GRID_SIZE / 2;

    const inset =
        GRID_SIZE * 2;

    const line =
        half - inset;

    const side =
        Math.floor(
            Math.random() * 4
        );

    if (side === 0) {

        return new THREE.Vector3(
            -line,
            0,
            Math.random() * line * 2 - line
        );
    }

    if (side === 1) {

        return new THREE.Vector3(
            line,
            0,
            Math.random() * line * 2 - line
        );
    }

    if (side === 2) {

        return new THREE.Vector3(
            Math.random() * line * 2 - line,
            0,
            -line
        );
    }

    return new THREE.Vector3(
        Math.random() * line * 2 - line,
        0,
        line
    );
}

// =====================================================
// Create Zombie
// =====================================================

function createZombie(
    scene,
    gameState,
    position
) {

    const zombie =
        new THREE.Group();

    zombie.position.copy(position);

    const model =
        createZombieModelInstance();

    zombie.add(model);

    scene.add(zombie);

    const enemy = {
        type: 'zombie',
        object: zombie,
        hp: ZOMBIE_HP,
        maxHp: ZOMBIE_HP,

        destroyed: false,
        dying: false,
        removed: false,

        deathTimer: 0,
        deathDuration: 1.0,
        deathLingerTimer: 0,
        deathLingerTime: ENEMY_DEAD_LINGER_TIME,
        hasFallen: false,
        deathDirection: new THREE.Vector3(0, 0, 1),
        deathAxis: new THREE.Vector3(1, 0, 0),
        deathStartQuaternion: zombie.quaternion.clone(),

        target: null,
        attackCooldown: 0,

        speed: ZOMBIE_SPEED,
        attackRange: ZOMBIE_ATTACK_RANGE,
        attackDamage: ZOMBIE_ATTACK_DAMAGE,
        attackCooldownMax: ZOMBIE_ATTACK_COOLDOWN,
        collisionRadius: ZOMBIE_COLLISION_RADIUS,

        hpBar: createHpBar(
            scene,
            zombie,
            ZOMBIE_HP,
            3.8
        )
    };

    gameState.enemies.push(enemy);
}

// =====================================================
// Chimera
// =====================================================

function createChimera(
    scene,
    gameState,
    position
) {

    const chimera =
        new THREE.Group();

    chimera.position.copy(position);

    const model =
        createChimeraModel();

    chimera.add(model);

    scene.add(chimera);

    const enemy = {
        type: 'chimera',
        object: chimera,
        hp: 200,
        maxHp: 200,

        destroyed: false,
        dying: false,
        removed: false,

        deathTimer: 0,
        deathDuration: 1.25,
        deathLingerTimer: 0,
        deathLingerTime: ENEMY_DEAD_LINGER_TIME,
        hasFallen: false,
        deathDirection: new THREE.Vector3(0, 0, 1),
        deathAxis: new THREE.Vector3(1, 0, 0),
        deathStartQuaternion: chimera.quaternion.clone(),

        target: null,
        attackCooldown: 0,

        speed: ZOMBIE_SPEED * 1.2,
        attackRange: ZOMBIE_ATTACK_RANGE,
        attackDamage: 400,
        attackCooldownMax: 2.0,
        collisionRadius: 1.4,

        hpBar: createHpBar(
            scene,
            chimera,
            200,
            5.4
        )
    };

    gameState.enemies.push(enemy);
}

function createChimeraModel() {

    const group =
        new THREE.Group();

    const bodyMat =
        new THREE.MeshStandardMaterial({
            color: 0x664488,
            roughness: 0.75,
            metalness: 0.05,
            emissive: 0x160022,
            emissiveIntensity: 0.25
        });

    const accentMat =
        new THREE.MeshStandardMaterial({
            color: 0xaa3355,
            roughness: 0.7
        });

    const body =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                2.4,
                2.0,
                3.2
            ),
            bodyMat
        );

    body.position.y = 2.0;

    group.add(body);

    const head =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.9,
                20,
                20
            ),
            bodyMat
        );

    head.position.set(
        0,
        3.35,
        -1.2
    );

    group.add(head);

    for (
        let i = 0;
        i < 4;
        i++
    ) {

        const leg =
            new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.25,
                    0.35,
                    1.7,
                    10
                ),
                accentMat
            );

        leg.position.set(
            i < 2 ? -0.8 : 0.8,
            0.85,
            i % 2 === 0 ? -0.9 : 0.9
        );

        group.add(leg);
    }

    const tail =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.14,
                0.24,
                2.4,
                10
            ),
            accentMat
        );

    tail.position.set(
        0,
        2.2,
        1.9
    );

    tail.rotation.x =
        Math.PI * 0.35;

    group.add(tail);

    group.scale.set(
        1.35,
        1.35,
        1.35
    );

    return group;
}

// =====================================================
// Enemy Update
// =====================================================

function updateEnemies(
    scene,
    gameState,
    delta,
    camera
) {

    for (
        const enemy of gameState.enemies
    ) {

        if (enemy.removed) continue;

        if (enemy.dying) {

            updateEnemyDeath(
                scene,
                enemy,
                delta
            );

            updateHpBar(
                enemy.hpBar,
                enemy.hp,
                camera
            );

            continue;
        }

        updateEnemy(
            scene,
            gameState,
            enemy,
            delta
        );

        updateHpBar(
            enemy.hpBar,
            enemy.hp,
            camera
        );
    }
}

function updateEnemy(
    scene,
    gameState,
    enemy,
    delta
) {

    if (enemy.attackCooldown > 0) {

        enemy.attackCooldown -= delta;
    }

    if (
        !enemy.target ||
        enemy.target.destroyed
    ) {

        if (enemy.attackCooldown > 0) return;

        enemy.target =
            findNearestTarget(
                enemy,
                gameState
            );

        if (!enemy.target) return;
    }

    const enemyPos =
        enemy.object.position;

    const targetRect =
        getTargetWorldRect(
            enemy.target
        );

    const closest =
        getClosestPointOnRect(
            enemyPos,
            targetRect
        );

    const direction =
        new THREE.Vector3(
            closest.x - enemyPos.x,
            0,
            closest.z - enemyPos.z
        );

    const distanceToModel =
        distancePointToRect(
            enemyPos,
            targetRect
        );

    if (
        distanceToModel >
        enemy.attackRange
    ) {

        if (
            direction.lengthSq() > 0
        ) {

            direction.normalize();

            tryMoveEnemy(
                enemy,
                direction,
                enemy.speed * delta,
                gameState
            );

            enemy.object.rotation.y =
                Math.atan2(
                    direction.x,
                    direction.z
                );
        }

    } else {

        if (enemy.attackCooldown <= 0) {

            const destroyed =
                damageTarget(
                    enemy.target,
                    enemy.attackDamage,
                    scene
                );

            enemy.attackCooldown =
                enemy.attackCooldownMax;

            if (destroyed) {

                enemy.target = null;
            }
        }
    }
}

function tryMoveEnemy(
    enemy,
    direction,
    amount,
    gameState
) {

    const pos =
        enemy.object.position;

    const candidates = [
        direction.clone(),
        rotateVector2D(direction, Math.PI / 3),
        rotateVector2D(direction, -Math.PI / 3),
        rotateVector2D(direction, Math.PI / 2),
        rotateVector2D(direction, -Math.PI / 2),
        rotateVector2D(direction, Math.PI * 0.75),
        rotateVector2D(direction, -Math.PI * 0.75)
    ];

    for (
        const dir of candidates
    ) {

        const nextX =
            pos.x + dir.x * amount;

        const nextZ =
            pos.z + dir.z * amount;

        if (
            isEnemyPositionBlocked(
                nextX,
                nextZ,
                enemy.collisionRadius
            )
        ) {

            continue;
        }

        if (
            isEnemyInsideAnySolidFacility(
                nextX,
                nextZ,
                gameState,
                enemy.target
            )
        ) {

            continue;
        }

        pos.x = nextX;
        pos.z = nextZ;

        return;
    }
}

function rotateVector2D(
    vector,
    angle
) {

    const cos =
        Math.cos(angle);

    const sin =
        Math.sin(angle);

    return new THREE.Vector3(
        vector.x * cos - vector.z * sin,
        0,
        vector.x * sin + vector.z * cos
    ).normalize();
}

// =====================================================
// Enemy Collision
// =====================================================

function resolveEnemyCollisions(
    gameState
) {

    const enemies =
        gameState.enemies.filter(
            (enemy) =>
                !enemy.destroyed &&
                !enemy.dying &&
                !enemy.removed
        );

    for (
        let i = 0;
        i < enemies.length;
        i++
    ) {

        for (
            let j = i + 1;
            j < enemies.length;
            j++
        ) {

            const a =
                enemies[i];

            const b =
                enemies[j];

            const posA =
                a.object.position;

            const posB =
                b.object.position;

            const dx =
                posB.x - posA.x;

            const dz =
                posB.z - posA.z;

            const distSq =
                dx * dx + dz * dz;

            const minDist =
                a.collisionRadius +
                b.collisionRadius;

            if (distSq === 0) {

                posA.x -= 0.05;
                posB.x += 0.05;
                continue;
            }

            if (
                distSq <
                minDist * minDist
            ) {

                const dist =
                    Math.sqrt(distSq);

                const overlap =
                    minDist - dist;

                const nx =
                    dx / dist;

                const nz =
                    dz / dist;

                posA.x -=
                    nx * overlap * 0.5;

                posA.z -=
                    nz * overlap * 0.5;

                posB.x +=
                    nx * overlap * 0.5;

                posB.z +=
                    nz * overlap * 0.5;
            }
        }
    }
}

// =====================================================
// Death Motion
// =====================================================

function updateEnemyDeath(
    scene,
    enemy,
    delta
) {

    if (!enemy.hasFallen) {

        enemy.deathTimer += delta;

        const t =
            Math.min(
                1,
                enemy.deathTimer /
                enemy.deathDuration
            );

        const angle =
            t *
            Math.PI *
            0.5;

        const q =
            new THREE.Quaternion()
                .setFromAxisAngle(
                    enemy.deathAxis,
                    angle
                );

        enemy.object.quaternion.copy(
            enemy.deathStartQuaternion
        );

        enemy.object.quaternion.multiply(q);

        enemy.object.position.y =
            Math.max(
                0,
                0.2 * (1 - t)
            );

        if (t >= 1) {

            enemy.hasFallen = true;
            enemy.deathLingerTimer = 0;
        }

        return;
    }

    enemy.deathLingerTimer += delta;

    if (
        enemy.deathLingerTimer >=
        enemy.deathLingerTime
    ) {

        enemy.removed = true;

        scene.remove(
            enemy.object
        );

        removeHpBar(
            scene,
            enemy.hpBar
        );
    }
}

// =====================================================
// Target Search
// =====================================================

function findNearestTarget(
    enemy,
    gameState
) {

    let nearest = null;
    let nearestDistance = Infinity;

    for (
        const target of gameState.defenseTargets
    ) {

        if (target.destroyed) continue;

        const rect =
            getTargetWorldRect(target);

        const distance =
            distancePointToRect(
                enemy.object.position,
                rect
            );

        if (
            distance <
            nearestDistance
        ) {

            nearestDistance = distance;
            nearest = target;
        }
    }

    return nearest;
}

// =====================================================
// Rect Utilities
// =====================================================

function getTargetWorldRect(target) {

    if (
        target.gridX !== undefined
    ) {

        return {
            minX: target.gridX * GRID_SIZE,
            maxX: (target.gridX + target.tileWidth) * GRID_SIZE,
            minZ: target.gridZ * GRID_SIZE,
            maxZ: (target.gridZ + target.tileDepth) * GRID_SIZE
        };
    }

    return {
        minX: target.object.position.x - GRID_SIZE * 2,
        maxX: target.object.position.x + GRID_SIZE * 2,
        minZ: target.object.position.z - GRID_SIZE * 2,
        maxZ: target.object.position.z + GRID_SIZE * 2
    };
}

function getClosestPointOnRect(
    point,
    rect
) {

    return {
        x: Math.max(
            rect.minX,
            Math.min(
                point.x,
                rect.maxX
            )
        ),
        z: Math.max(
            rect.minZ,
            Math.min(
                point.z,
                rect.maxZ
            )
        )
    };
}

function distancePointToRect(
    point,
    rect
) {

    const closest =
        getClosestPointOnRect(
            point,
            rect
        );

    const dx =
        point.x - closest.x;

    const dz =
        point.z - closest.z;

    return Math.sqrt(
        dx * dx + dz * dz
    );
}

function isPointInsideRect(
    x,
    z,
    rect
) {

    return (
        x >= rect.minX &&
        x <= rect.maxX &&
        z >= rect.minZ &&
        z <= rect.maxZ
    );
}

function isEnemyInsideAnySolidFacility(
    x,
    z,
    gameState,
    ignoreTarget = null
) {

    for (
        const target of gameState.defenseTargets
    ) {

        if (
            target.destroyed ||
            target === ignoreTarget
        ) {

            continue;
        }

        const rect =
            getTargetWorldRect(target);

        if (
            isPointInsideRect(
                x,
                z,
                rect
            )
        ) {

            return true;
        }
    }

    return false;
}

// =====================================================
// Enemy Damage API
// =====================================================

export function damageEnemy(
    scene,
    enemy,
    amount,
    hitSourcePosition = null
) {

    if (
        !enemy ||
        enemy.destroyed ||
        enemy.dying ||
        enemy.removed
    ) {

        return;
    }

    enemy.hp -= amount;

    if (
        enemy.hp > 0
    ) {

        return;
    }

    enemy.hp = 0;

    enemy.destroyed = true;
    enemy.dying = true;
    enemy.target = null;

    const enemyPos =
        enemy.object.position.clone();

    let fallDirection =
        new THREE.Vector3(
            0,
            0,
            1
        );

    if (
        hitSourcePosition
    ) {

        fallDirection.subVectors(
            enemyPos,
            hitSourcePosition
        );

        fallDirection.y = 0;

        if (
            fallDirection.lengthSq() > 0
        ) {

            fallDirection.normalize();
        }
    }

    enemy.deathDirection =
        fallDirection;

    enemy.deathAxis =
        new THREE.Vector3(
            -fallDirection.z,
            0,
            fallDirection.x
        ).normalize();

    enemy.deathTimer = 0;
    enemy.deathLingerTimer = 0;
    enemy.hasFallen = false;

    enemy.deathStartQuaternion =
        enemy.object.quaternion.clone();
}