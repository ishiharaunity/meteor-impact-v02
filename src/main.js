import {
    gameState
} from './core/gameState.js';

import {
    createSceneSetup
} from './core/sceneSetup.js';

import {
    createWorld
} from './world/worldSetup.js';

import {
    createPreview,
    updatePendingBuildingCollisions,
    updateTurretDefense
} from './systems/buildingSystem.js';

import {
    createWarningSystem,
    updateWarningSystem,
    updateCapitalDefense
} from './systems/warningSystem.js';

import {
    setupInput,
    getInputKeys,
    isRestartKeyPressed,
    updateContinuousBuild
} from './systems/inputSystem.js';

import {
    createPlayer,
    movePlayer,
    updateCameraFollow
} from './systems/playerSystem.js';

import {
    updateUI,
    showCenterMessage,
    showVictoryMessage,
    setStartGameHandler,
    hideTitleScreen,
    updateRestartUI
} from './systems/uiSystem.js';

import {
    updateRaidSystem
} from './systems/enemySystem.js';

import {
    updateAllHpBars
} from './systems/healthSystem.js';

import {
    updateEnemyIndicators
} from './systems/enemyIndicatorSystem.js';

import {
    loadMineModel,
    loadHouseModel
} from './systems/modelSystem.js';

const {
    scene,
    camera,
    renderer
} = createSceneSetup();

let ground = null;
let warningSystem = null;
let player = null;

let initializedGame = false;

loadMineModel();
loadHouseModel();

setStartGameHandler((difficulty) => {

    if (
        initializedGame
    ) {

        return;
    }

    initializedGame = true;

    gameState.difficulty =
        difficulty ?? 'normal';

    const world =
        createWorld(
            scene,
            gameState
        );

    ground =
        world.ground;

    warningSystem =
        createWarningSystem(
            scene,
            gameState
        );

    player =
        createPlayer(scene);

    createPreview(
        scene,
        gameState
    );

    setupInput({
        camera,
        renderer,
        ground,
        scene,
        gameState,
        player
    });

    gameState.gameStarted = true;

    hideTitleScreen();

    lastTime = performance.now();

    updateUI(gameState);
});

let lastTime =
    performance.now();

function updateEconomy(delta) {

    gameState.funds +=
        gameState.mineCount *
        20 *
        delta;
}

function updateResearch(delta) {

    if (
        gameState.currentTier >= 2 &&
        gameState.labCount > 0
    ) {

        gameState.researchProgress +=
            delta *
            gameState.labCount *
            5;

        if (
            gameState.researchProgress >= 100
        ) {

            gameState.researchProgress = 100;
        }
    }
}

function updateRestart(delta) {

    if (
        !gameState.gameStarted
    ) {

        gameState.restartHoldTime = 0;

        updateRestartUI(gameState);

        return;
    }

    if (
        isRestartKeyPressed()
    ) {

        gameState.restartHoldTime +=
            delta;

        if (
            gameState.restartHoldTime >=
            gameState.restartRequiredTime
        ) {

            location.reload();
        }

    } else {

        gameState.restartHoldTime = 0;
    }

    updateRestartUI(gameState);
}

function checkCapitalDefeat() {

    if (
        gameState.capital &&
        gameState.capital.destroyed &&
        !gameState.gameOver
    ) {

        gameState.gameOver = true;

        showCenterMessage(
            '首都が破壊されました！\nGAME OVER',
            null
        );
    }
}

function getAliveEnemyCount() {

    return gameState.enemies.filter(
        (enemy) =>
            !enemy.destroyed &&
            !enemy.dying &&
            !enemy.removed
    ).length;
}

function checkVictory() {

    if (
        gameState.victory ||
        gameState.gameOver
    ) {

        return;
    }

    if (
        gameState.waveCount >= 5 &&
        !gameState.inRaid &&
        getAliveEnemyCount() === 0
    ) {

        gameState.victory = true;
        gameState.gameOver = true;

        showVictoryMessage();
    }
}

function animate(now) {

    requestAnimationFrame(
        animate
    );

    const delta =
        Math.min(
            (now - lastTime) / 1000,
            0.05
        );

    lastTime = now;

    updateRestart(delta);

    if (
        !gameState.gameStarted ||
        !initializedGame
    ) {

        renderer.render(
            scene,
            camera
        );

        return;
    }

    if (
        !gameState.gameOver
    ) {

        const keys =
            getInputKeys();

        movePlayer(
            player,
            keys,
            delta
        );

        updatePendingBuildingCollisions(
            gameState,
            player
        );

        updateCameraFollow(
            camera,
            player
        );

        updateContinuousBuild(
            delta
        );

        updateEconomy(delta);

        updateResearch(delta);

        updateRaidSystem(
            scene,
            gameState,
            delta,
            camera
        );

        updateCapitalDefense(
            warningSystem,
            gameState,
            scene,
            delta
        );

        updateTurretDefense(
            scene,
            gameState,
            delta
        );

        updateWarningSystem(
            warningSystem,
            gameState,
            scene
        );

        checkCapitalDefeat();

        checkVictory();
    }

    updateAllHpBars(
        gameState,
        camera,
        delta
    );

    updateEnemyIndicators(
        gameState,
        camera
    );

    updateUI(gameState);

    renderer.render(
        scene,
        camera
    );
}

updateUI(gameState);

requestAnimationFrame(
    animate
);