import * as THREE from 'three';

import {
    GRID_SIZE
} from '../core/gameState.js';

import {
    isRectAreaOccupied,
    occupyRectArea,
    addRoadTile,
    addCollisionRect,
    hasAdjacentRoadOrCapital,
    hasFullRoadAdjacent
} from './gridSystem.js';

import {
    updateUI,
    showCenterMessage
} from './uiSystem.js';

import {
    createBuildingMaterial,
    createPreviewMaterial,
    getBuildingColor
} from './materialSystem.js';

import {
    createHpBar
} from './healthSystem.js';

import {
    createMineModelInstance,
    createHouseModelInstance,
    createTurretModelInstance
} from './modelSystem.js';

let previewMesh = null;

// =====================================================
// Building Data
// =====================================================

export function getBuildingData(type) {

    if (type === 'road') {

        return {
            name: '道路',
            tier: 1,
            tileWidth: 1,
            tileDepth: 1,
            geometry: new THREE.BoxGeometry(
                4,
                0.22,
                4
            ),
            height: 0.22,
            cost: 1,
            residentChange: 0,
            powerChange: 0,
            hp: null
        };
    }

    if (type === 'house') {

        return {
            name: '住宅',
            tier: 1,
            tileWidth: 1,
            tileDepth: 1,
            geometry: new THREE.BoxGeometry(
                4,
                4,
                4
            ),
            height: 4,
            cost: 100,
            residentChange: 5,
            powerChange: 0,
            hp: 40
        };
    }

    if (type === 'mine') {

        return {
            name: '鉱山',
            tier: 1,
            tileWidth: 1,
            tileDepth: 2,
            geometry: new THREE.BoxGeometry(
                4,
                3,
                8
            ),
            height: 3,
            cost: 250,
            residentChange: -2,
            powerChange: 0,
            hp: 60
        };
    }

    if (type === 'turret') {

        return {
            name: 'タレット',
            tier: 1,
            tileWidth: 1,
            tileDepth: 1,
            geometry: new THREE.CylinderGeometry(
                1.7,
                2,
                4,
                20
            ),
            height: 4,
            cost: 400,
            residentChange: 0,
            powerChange: 0,
            hp: 80,
            attackRange: GRID_SIZE * 5,
            attackCooldown: 0,
            attackInterval: 1.0,
            attackDamage: 10
        };
    }

    if (type === 'generator') {

        return {
            name: '発電所',
            tier: 2,
            tileWidth: 3,
            tileDepth: 2,
            geometry: new THREE.BoxGeometry(
                12,
                6,
                8
            ),
            height: 6,
            cost: 1000,
            residentChange: -5,
            powerChange: 200,
            hp: 100
        };
    }

    if (type === 'lab') {

        return {
            name: '研究所',
            tier: 2,
            tileWidth: 2,
            tileDepth: 2,
            geometry: new THREE.BoxGeometry(
                8,
                8,
                8
            ),
            height: 8,
            cost: 1000,
            residentChange: -5,
            powerChange: -300,
            hp: 120
        };
    }

    return null;
}

// =====================================================
// Player Range
// =====================================================

function isWithinPlayerBuildRange(
    player,
    gridX,
    gridZ,
    width,
    depth
) {

    if (!player) return true;

    const playerGridX =
        Math.round(
            player.position.x / GRID_SIZE
        );

    const playerGridZ =
        Math.round(
            player.position.z / GRID_SIZE
        );

    const closestX =
        Math.max(
            gridX,
            Math.min(
                playerGridX,
                gridX + width - 1
            )
        );

    const closestZ =
        Math.max(
            gridZ,
            Math.min(
                playerGridZ,
                gridZ + depth - 1
            )
        );

    const distance =
        Math.max(
            Math.abs(
                playerGridX - closestX
            ),
            Math.abs(
                playerGridZ - closestZ
            )
        );

    return distance <= 3;
}

// =====================================================
// Player / Building Contact
// =====================================================

function isPlayerTouchingBuildingRect(
    player,
    gridX,
    gridZ,
    width,
    depth
) {

    if (!player) return false;

    const playerRadius = 1.15;

    const minX =
        gridX * GRID_SIZE -
        playerRadius;

    const maxX =
        (gridX + width) * GRID_SIZE +
        playerRadius;

    const minZ =
        gridZ * GRID_SIZE -
        playerRadius;

    const maxZ =
        (gridZ + depth) * GRID_SIZE +
        playerRadius;

    return (
        player.position.x >= minX &&
        player.position.x <= maxX &&
        player.position.z >= minZ &&
        player.position.z <= maxZ
    );
}

// =====================================================
// Build Check
// =====================================================

export function getBuildFailureReasons(
    type,
    gameState,
    gridX = null,
    gridZ = null,
    player = null
) {

    const reasons = [];

    const data =
        getBuildingData(type);

    if (!data) {

        reasons.push(
            '建物データがありません！'
        );

        return reasons;
    }

    if (
        gridX !== null &&
        gridZ !== null
    ) {

        if (
            isRectAreaOccupied(
                gridX,
                gridZ,
                data.tileWidth,
                data.tileDepth
            )
        ) {

            reasons.push(
                'ここには建設できません！'
            );
        }

        if (
            !isWithinPlayerBuildRange(
                player,
                gridX,
                gridZ,
                data.tileWidth,
                data.tileDepth
            )
        ) {

            reasons.push(
                'プレイヤーから遠すぎます！'
            );
        }

        if (
            type === 'road' &&
            !hasAdjacentRoadOrCapital(
                gridX,
                gridZ,
                data.tileWidth,
                data.tileDepth
            )
        ) {

            reasons.push(
                '道路は首都か既存道路に隣接している必要があります！'
            );
        }

        if (
            type !== 'road' &&
            !hasFullRoadAdjacent(
                gridX,
                gridZ,
                data.tileWidth,
                data.tileDepth
            )
        ) {

            reasons.push(
                '道路に接していません！'
            );
        }
    }

    if (
        gameState.currentTier <
        data.tier
    ) {

        reasons.push(
            'まだアンロックされていません！'
        );
    }

    if (
        gameState.funds <
        data.cost
    ) {

        reasons.push(
            '資金が足りません！'
        );
    }

    if (
        gameState.residents +
        data.residentChange <
        0
    ) {

        reasons.push(
            '住民の数が足りません！'
        );
    }

    if (
        gameState.power +
        data.powerChange <
        0
    ) {

        reasons.push(
            '電力が足りません！'
        );
    }

    return reasons;
}

// =====================================================
// Costs
// =====================================================

function applyBuildingCost(
    type,
    gameState
) {

    const data =
        getBuildingData(type);

    const changes = {
        funds: -data.cost,
        residents: data.residentChange,
        power: data.powerChange
    };

    gameState.funds += changes.funds;
    gameState.residents += changes.residents;
    gameState.power += changes.power;

    return changes;
}

// =====================================================
// Tier Unlock
// =====================================================

function checkTierUnlock(gameState) {

    if (
        gameState.currentTier < 2 &&
        gameState.houseCount >= 3 &&
        gameState.mineCount >= 2
    ) {

        gameState.currentTier = 2;

        if (
            !gameState.labUnlockMessageShown
        ) {

            gameState.labUnlockMessageShown = true;

            showCenterMessage(
                '発電所と研究所がアンロックされました！'
            );
        }
    }
}

// =====================================================
// Preview
// =====================================================

export function createPreview(
    scene,
    gameState
) {

    if (previewMesh) {

        scene.remove(previewMesh);

        previewMesh.geometry.dispose();

        previewMesh.material.dispose();
    }

    const data =
        getBuildingData(
            gameState.currentBuilding
        );

    if (!data) return;

    const material =
        createPreviewMaterial(
            gameState.currentBuilding
        );

    previewMesh =
        new THREE.Mesh(
            data.geometry,
            material
        );

    previewMesh.position.y =
        data.height / 2;

    previewMesh.renderOrder = 10;

    scene.add(previewMesh);
}

export function updatePreview(
    position,
    gameState,
    player = null
) {

    if (!previewMesh) return;

    const data =
        getBuildingData(
            gameState.currentBuilding
        );

    if (!data) return;

    const gridX =
        Math.round(
            position.x / GRID_SIZE
        );

    const gridZ =
        Math.round(
            position.z / GRID_SIZE
        );

    const reasons =
        getBuildFailureReasons(
            gameState.currentBuilding,
            gameState,
            gridX,
            gridZ,
            player
        );

    if (
        reasons.length > 0
    ) {

        previewMesh.material.color.set(
            0xff0000
        );

    } else {

        previewMesh.material.color.set(
            getBuildingColor(
                gameState.currentBuilding
            )
        );
    }

    const worldWidth =
        data.tileWidth * GRID_SIZE;

    const worldDepth =
        data.tileDepth * GRID_SIZE;

    previewMesh.position.set(
        gridX * GRID_SIZE + worldWidth / 2,
        data.height / 2,
        gridZ * GRID_SIZE + worldDepth / 2
    );
}

// =====================================================
// Create Building
// =====================================================

export function createBuilding(
    position,
    scene,
    gameState,
    player = null
) {

    if (gameState.gameOver) {

        return {
            success: false,
            reasons: [
                'ゲーム終了後は建設できません！'
            ]
        };
    }

    const type =
        gameState.currentBuilding;

    const data =
        getBuildingData(type);

    if (!data) {

        return {
            success: false,
            reasons: [
                '建物データがありません！'
            ]
        };
    }

    const gridX =
        Math.round(
            position.x / GRID_SIZE
        );

    const gridZ =
        Math.round(
            position.z / GRID_SIZE
        );

    const reasons =
        getBuildFailureReasons(
            type,
            gameState,
            gridX,
            gridZ,
            player
        );

    if (
        reasons.length > 0
    ) {

        return {
            success: false,
            reasons
        };
    }

    let building;

    if (
        type === 'mine'
    ) {

        building =
            createMineModelInstance();

    } else if (
        type === 'house'
    ) {

        building =
            createHouseModelInstance();

    } else if (
        type === 'turret'
    ) {

        building =
            createTurretModelInstance();

    } else {

        const material =
            createBuildingMaterial(type);

        building =
            new THREE.Mesh(
                data.geometry,
                material
            );
    }

    const worldWidth =
        data.tileWidth * GRID_SIZE;

    const worldDepth =
        data.tileDepth * GRID_SIZE;

    if (
        type === 'mine' ||
        type === 'house' ||
        type === 'turret'
    ) {

        building.position.set(
            gridX * GRID_SIZE + worldWidth / 2,
            0,
            gridZ * GRID_SIZE + worldDepth / 2
        );

    } else {

        building.position.set(
            gridX * GRID_SIZE + worldWidth / 2,
            data.height / 2,
            gridZ * GRID_SIZE + worldDepth / 2
        );
    }

    building.userData.type =
        type;

    scene.add(building);

    gameState.buildings.push(
        building
    );

    occupyRectArea(
        gridX,
        gridZ,
        data.tileWidth,
        data.tileDepth
    );

    if (type === 'road') {

        addRoadTile(
            gridX,
            gridZ
        );
    }

    const changes =
        applyBuildingCost(
            type,
            gameState
        );

    if (type === 'road') gameState.roadCount++;
    if (type === 'house') gameState.houseCount++;
    if (type === 'mine') gameState.mineCount++;
    if (type === 'turret') gameState.turretCount++;
    if (type === 'generator') gameState.generatorCount++;
    if (type === 'lab') gameState.labCount++;

    if (
        data.hp !== null
    ) {

        const target = {
            type,
            name: data.name,
            object: building,
            hp: data.hp,
            maxHp: data.hp,
            destroyed: false,
            color: getBuildingColor(type),

            gridX,
            gridZ,
            tileWidth: data.tileWidth,
            tileDepth: data.tileDepth,

            collisionActive: false,
            pendingCollision: false,

            hpBar: createHpBar(
                scene,
                building,
                data.hp,
                data.height + 1.2
            )
        };

        if (
            isPlayerTouchingBuildingRect(
                player,
                gridX,
                gridZ,
                data.tileWidth,
                data.tileDepth
            )
        ) {

            target.pendingCollision = true;

        } else {

            addCollisionRect(
                gridX,
                gridZ,
                data.tileWidth,
                data.tileDepth
            );

            target.collisionActive = true;
        }

        gameState.defenseTargets.push(
            target
        );

        building.userData.target =
            target;

        if (
            type === 'turret'
        ) {

            const turret = {
                object: building,
                target,
                attackRange: data.attackRange,
                attackCooldown: 0,
                attackInterval: data.attackInterval,
                attackDamage: data.attackDamage
            };

            gameState.turrets.push(
                turret
            );
        }
    }

    checkTierUnlock(gameState);

    updateUI(gameState);

    return {
        success: true,
        reasons: [],
        object: building,
        worldPosition: building.position.clone(),
        changes
    };
}

// =====================================================
// Pending Collision Sync
// =====================================================

export function updatePendingBuildingCollisions(
    gameState,
    player
) {

    for (
        const target of gameState.defenseTargets
    ) {

        if (
            target.destroyed ||
            target.collisionActive ||
            !target.pendingCollision
        ) {

            continue;
        }

        if (
            !isPlayerTouchingBuildingRect(
                player,
                target.gridX,
                target.gridZ,
                target.tileWidth,
                target.tileDepth
            )
        ) {

            addCollisionRect(
                target.gridX,
                target.gridZ,
                target.tileWidth,
                target.tileDepth
            );

            target.collisionActive = true;
            target.pendingCollision = false;
        }
    }
}

// =====================================================
// Turret Defense
// =====================================================

export function updateTurretDefense(
    scene,
    gameState,
    delta
) {

    if (
        !gameState.inRaid
    ) {

        return;
    }

    for (
        const turret of gameState.turrets
    ) {

        if (
            turret.target.destroyed
        ) {

            continue;
        }

        turret.attackCooldown -=
            delta;

        if (
            turret.attackCooldown > 0
        ) {

            continue;
        }

        const enemy =
            findNearestEnemyForTurret(
                turret,
                gameState
            );

        if (!enemy) {

            continue;
        }

        turret.attackCooldown =
            turret.attackInterval;

        rotateTurretToEnemy(
            turret.object,
            enemy.object
        );

        fireTurretShot(
            scene,
            turret.object,
            enemy.object
        );

        import('./enemySystem.js').then(
            (module) => {

                module.damageEnemy(
                    scene,
                    enemy,
                    turret.attackDamage,
                    turret.object.position
                );
            }
        );
    }
}

function rotateTurretToEnemy(
    turretObject,
    enemyObject
) {

    const dx =
        enemyObject.position.x -
        turretObject.position.x;

    const dz =
        enemyObject.position.z -
        turretObject.position.z;

    // タレットモデルの前後が逆だったため Math.PI を加えて補正
    turretObject.rotation.y =
        Math.atan2(
            dx,
            dz
        ) + Math.PI;
}

function findNearestEnemyForTurret(
    turret,
    gameState
) {

    let selected = null;
    let selectedDistance = Infinity;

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
            turret.object.position.distanceTo(
                enemy.object.position
            );

        if (
            distance <= turret.attackRange &&
            distance < selectedDistance
        ) {

            selected = enemy;
            selectedDistance = distance;
        }
    }

    return selected;
}

function fireTurretShot(
    scene,
    turretObject,
    enemyObject
) {

    const start =
        turretObject.position.clone();

    start.y += 3.2;

    const end =
        enemyObject.position.clone();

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
            0.05,
            0.05,
            length,
            8
        );

    const material =
        new THREE.MeshBasicMaterial({
            color: 0xffee66,
            transparent: true,
            opacity: 0.9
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

    }, 80);
}