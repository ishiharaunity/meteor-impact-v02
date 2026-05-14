import * as THREE from 'three';

import {
    createPreview,
    updatePreview,
    createBuilding,
    getBuildingData
} from './buildingSystem.js';

import {
    updateUI,
    showFloatingText,
    showWorldFloatingText,
    showResourceChangeText,
    setHotbarSelectHandler
} from './uiSystem.js';

import {
    rotatePlayerToPoint
} from './playerSystem.js';

const keys = {};

const buildHold = {
    isHolding: false,
    timer: 0,
    interval: 0.18,
    lastPoint: null,
    lastScreenX: 0,
    lastScreenY: 0,
    scene: null,
    gameState: null,
    player: null,
    camera: null
};

export function setupInput({
    camera,
    renderer,
    ground,
    scene,
    gameState,
    player
}) {
    const raycaster =
        new THREE.Raycaster();

    const mouse =
        new THREE.Vector2();

    buildHold.scene = scene;
    buildHold.gameState = gameState;
    buildHold.player = player;
    buildHold.camera = camera;

    function selectBuildingType(type) {

        if (
            !gameState.gameStarted
        ) {

            return;
        }

        const data =
            getBuildingData(type);

        if (!data) {

            return;
        }

        if (
            gameState.currentTier <
            data.tier
        ) {

            showFloatingText(
                ['まだアンロックされていません！'],
                window.innerWidth / 2,
                window.innerHeight - 120
            );

            return;
        }

        gameState.currentBuilding =
            type;

        createPreview(
            scene,
            gameState
        );

        updateUI(gameState);
    }

    function updateMouseRay(event) {

        mouse.x =
            (event.clientX /
            window.innerWidth) * 2 - 1;

        mouse.y =
            -(event.clientY /
            window.innerHeight) * 2 + 1;

        raycaster.setFromCamera(
            mouse,
            camera
        );

        return raycaster.intersectObject(
            ground
        );
    }

    function getConsumedMessages(changes) {

        const messages = [];

        if (
            changes.funds < 0
        ) {

            messages.push(
                `💰${changes.funds}万円`
            );
        }

        if (
            changes.residents < 0
        ) {

            messages.push(
                `👤${changes.residents}人`
            );
        }

        if (
            changes.power < 0
        ) {

            messages.push(
                `⚡${changes.power}kWh`
            );
        }

        return messages;
    }

    function handleBuildResult(
        result,
        screenX,
        screenY,
        showError
    ) {

        if (!result) return;

        if (
            result.success
        ) {

            const messages =
                getConsumedMessages(
                    result.changes
                );

            if (
                messages.length > 0
            ) {

                showWorldFloatingText(
                    result.worldPosition,
                    camera,
                    messages,
                    'success'
                );
            }

            showResourceChangeText(
                result.changes
            );

            return;
        }

        if (
            showError
        ) {

            showFloatingText(
                result.reasons,
                screenX,
                screenY
            );
        }
    }

    setHotbarSelectHandler(
        selectBuildingType
    );

    window.addEventListener(
        'mousemove',
        (event) => {

            if (
                !gameState.gameStarted
            ) {

                return;
            }

            const intersects =
                updateMouseRay(event);

            if (
                intersects.length > 0
            ) {

                const point =
                    intersects[0].point;

                buildHold.lastPoint =
                    point.clone();

                buildHold.lastScreenX =
                    event.clientX;

                buildHold.lastScreenY =
                    event.clientY;

                rotatePlayerToPoint(
                    player,
                    point
                );

                updatePreview(
                    point,
                    gameState,
                    player
                );
            }
        }
    );

    window.addEventListener(
        'mousedown',
        (event) => {

            if (
                event.button !== 2
            ) {

                return;
            }

            event.preventDefault();

            if (
                !gameState.gameStarted ||
                gameState.gameOver
            ) {

                return;
            }

            const intersects =
                updateMouseRay(event);

            if (
                intersects.length > 0
            ) {

                const point =
                    intersects[0].point;

                buildHold.isHolding = true;
                buildHold.timer = 0;
                buildHold.lastPoint =
                    point.clone();
                buildHold.lastScreenX =
                    event.clientX;
                buildHold.lastScreenY =
                    event.clientY;

                const result =
                    createBuilding(
                        point,
                        scene,
                        gameState,
                        player
                    );

                handleBuildResult(
                    result,
                    event.clientX,
                    event.clientY,
                    true
                );
            }
        }
    );

    window.addEventListener(
        'mouseup',
        (event) => {

            if (
                event.button === 2
            ) {

                buildHold.isHolding = false;
                buildHold.timer = 0;
            }
        }
    );

    window.addEventListener(
        'blur',
        () => {

            buildHold.isHolding = false;
            buildHold.timer = 0;
        }
    );

    window.addEventListener(
        'contextmenu',
        (event) => {

            event.preventDefault();
        }
    );

    document.addEventListener(
        'keydown',
        (event) => {

            keys[event.code] = true;

            if (
                !gameState.gameStarted
            ) {

                return;
            }

            // ===== Skip Raid Wait =====
            if (
                event.code === 'Enter' &&
                !gameState.inRaid &&
                !gameState.gameOver
            ) {

                gameState.raidTimer = 0;

                updateUI(gameState);

                return;
            }

            // ===== Debug Activate =====
            if (
                !gameState.debugMode &&
                keys['KeyU'] &&
                keys['KeyI'] &&
                keys['KeyO'] &&
                keys['KeyP']
            ) {

                gameState.debugMode = true;

                updateUI(gameState);

                return;
            }

            // ===== Debug =====
            if (gameState.debugMode) {

                if (event.code === 'KeyU') {

                    gameState.raidTimer -= 10;
                }

                if (event.code === 'KeyI') {

                    gameState.raidTimer -= 30;
                }

                if (event.code === 'KeyO') {

                    gameState.raidTimer = 0;
                }

                if (event.code === 'KeyP') {

                    if (gameState.capital) {

                        gameState.capital.hp = 1;
                    }
                }
            }

            if (event.code === 'Digit1') {

                selectBuildingType('road');
            }

            if (event.code === 'Digit2') {

                selectBuildingType('house');
            }

            if (event.code === 'Digit3') {

                selectBuildingType('mine');
            }

            if (event.code === 'Digit4') {

                selectBuildingType('turret');
            }

            if (event.code === 'Digit5') {

                selectBuildingType('generator');
            }

            if (event.code === 'Digit6') {

                selectBuildingType('lab');
            }

            updateUI(gameState);
        }
    );

    document.addEventListener(
        'keyup',
        (event) => {

            keys[event.code] = false;
        }
    );

    window.addEventListener(
        'wheel',
        (event) => {

            if (
                !gameState.gameStarted
            ) {

                return;
            }

            if (event.deltaY < 0) {

                camera.position.y -= 2;

                camera.position.z -= 2;
            }

            if (event.deltaY > 0) {

                camera.position.y += 2;

                camera.position.z += 2;
            }

            camera.position.y =
                THREE.MathUtils.clamp(
                    camera.position.y,
                    10,
                    80
                );

            camera.position.z =
                THREE.MathUtils.clamp(
                    camera.position.z,
                    10,
                    120
                );
        }
    );

    window.addEventListener(
        'resize',
        () => {

            camera.aspect =
                window.innerWidth /
                window.innerHeight;

            camera.updateProjectionMatrix();

            renderer.setSize(
                window.innerWidth,
                window.innerHeight
            );
        }
    );
}

export function updateContinuousBuild(delta) {

    if (
        !buildHold.isHolding ||
        !buildHold.lastPoint ||
        !buildHold.scene ||
        !buildHold.gameState
    ) {

        return;
    }

    if (
        buildHold.gameState.gameOver ||
        !buildHold.gameState.gameStarted
    ) {

        return;
    }

    buildHold.timer += delta;

    if (
        buildHold.timer <
        buildHold.interval
    ) {

        return;
    }

    buildHold.timer = 0;

    const result =
        createBuilding(
            buildHold.lastPoint,
            buildHold.scene,
            buildHold.gameState,
            buildHold.player
        );

    if (
        result &&
        result.success
    ) {

        const messages = [];

        if (
            result.changes.funds < 0
        ) {

            messages.push(
                `💰${result.changes.funds}万円`
            );
        }

        if (
            result.changes.residents < 0
        ) {

            messages.push(
                `👤${result.changes.residents}人`
            );
        }

        if (
            result.changes.power < 0
        ) {

            messages.push(
                `⚡${result.changes.power}kWh`
            );
        }

        if (
            messages.length > 0
        ) {

            showWorldFloatingText(
                result.worldPosition,
                buildHold.camera,
                messages,
                'success'
            );
        }

        showResourceChangeText(
            result.changes
        );
    }
}

export function getInputKeys() {

    return keys;
}

export function isRestartKeyPressed() {

    return !!keys['KeyR'];
}