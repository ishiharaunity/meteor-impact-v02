import * as THREE from 'three';

const MAX_INDICATORS = 32;

let initialized = false;
let indicators = [];

// =====================================================
// Init
// =====================================================

function initIndicators() {

    if (initialized) {

        return;
    }

    initialized = true;

    for (
        let i = 0;
        i < MAX_INDICATORS;
        i++
    ) {

        const element =
            document.createElement('div');

        element.className =
            'enemy-indicator';

        element.style.display =
            'none';

        document.body.appendChild(
            element
        );

        indicators.push(element);
    }
}

// =====================================================
// Update
// =====================================================

export function updateEnemyIndicators(
    gameState,
    camera
) {

    initIndicators();

    for (
        const indicator of indicators
    ) {

        indicator.style.display =
            'none';
    }

    if (
        !gameState.gameStarted ||
        gameState.gameOver
    ) {

        return;
    }

    const enemies =
        gameState.enemies.filter(
            (enemy) =>
                !enemy.destroyed &&
                !enemy.dying &&
                !enemy.removed
        );

    let index = 0;

    for (
        const enemy of enemies
    ) {

        if (
            index >= indicators.length
        ) {

            break;
        }

        const screen =
            worldToScreen(
                enemy.object.position,
                camera
            );

        if (
            screen.visible
        ) {

            continue;
        }

        const indicator =
            indicators[index];

        index++;

        indicator.style.display =
            'block';

        indicator.style.left =
            `${screen.x}px`;

        indicator.style.top =
            `${screen.y}px`;

        indicator.style.transform =
            `rotate(${screen.angle}rad)`;
    }
}

// =====================================================
// Projection
// =====================================================

function worldToScreen(
    worldPosition,
    camera
) {

    const vector =
        worldPosition.clone();

    vector.project(camera);

    const width =
        window.innerWidth;

    const height =
        window.innerHeight;

    const centerX =
        width / 2;

    const centerY =
        height / 2;

    const rawX =
        (vector.x * 0.5 + 0.5) *
        width;

    const rawY =
        (-vector.y * 0.5 + 0.5) *
        height;

    const visible =
        vector.z >= -1 &&
        vector.z <= 1 &&
        rawX >= 0 &&
        rawX <= width &&
        rawY >= 0 &&
        rawY <= height;

    const dx =
        rawX - centerX;

    const dy =
        rawY - centerY;

    const angle =
        Math.atan2(
            dy,
            dx
        ) + Math.PI / 2;

    const margin =
        42;

    let x =
        rawX;

    let y =
        rawY;

    if (!visible) {

        const length =
            Math.sqrt(
                dx * dx +
                dy * dy
            ) || 1;

        const nx =
            dx / length;

        const ny =
            dy / length;

        const maxX =
            centerX - margin;

        const maxY =
            centerY - margin;

        const scale =
            Math.min(
                Math.abs(maxX / nx),
                Math.abs(maxY / ny)
            );

        x =
            centerX + nx * scale;

        y =
            centerY + ny * scale;
    }

    x =
        THREE.MathUtils.clamp(
            x,
            margin,
            width - margin
        );

    y =
        THREE.MathUtils.clamp(
            y,
            margin,
            height - margin
        );

    return {
        x,
        y,
        angle,
        visible
    };
}