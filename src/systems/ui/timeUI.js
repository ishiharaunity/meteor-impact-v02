import {
    getAliveEnemyCount
} from './uiFormat.js';

export function createTimePanel() {

    const timePanel =
        document.createElement('div');

    timePanel.id =
        'time-panel';

    timePanel.innerHTML =
        `
        <div id="time-label">
            襲撃まで 60秒
        </div>
        <div id="time-bar-frame">
            <div id="time-bar-fill"></div>
        </div>
        <div id="skip-hint">
            Enterキーを押して 襲撃までスキップ
        </div>
        `;

    document.body.appendChild(
        timePanel
    );
}

export function updateTimeBar(gameState) {

    const label =
        document.getElementById(
            'time-label'
        );

    const fill =
        document.getElementById(
            'time-bar-fill'
        );

    const frame =
        document.getElementById(
            'time-bar-frame'
        );

    const skipHint =
        document.getElementById(
            'skip-hint'
        );

    if (
        !label ||
        !fill ||
        !frame
    ) {

        return;
    }

    if (gameState.inRaid) {

        const aliveEnemyCount =
            getAliveEnemyCount(gameState);

        label.innerHTML =
            `${gameState.waveCount}WAVE<br>残りの敵 ${aliveEnemyCount}体`;

        fill.style.width =
            '100%';

        fill.classList.add(
            'raid'
        );

        frame.classList.add(
            'warning'
        );

        if (skipHint) {

            skipHint.style.display =
                'none';
        }

        return;
    }

    fill.classList.remove(
        'raid'
    );

    label.textContent =
        `襲撃まで ${Math.ceil(gameState.raidTimer)}秒`;

    const ratio =
        Math.max(
            0,
            Math.min(
                1,
                gameState.raidTimer / 60
            )
        );

    fill.style.width =
        `${ratio * 100}%`;

    frame.classList.toggle(
        'warning',
        gameState.raidTimer <= 10
    );

    if (skipHint) {

        skipHint.style.display =
            gameState.gameStarted &&
            !gameState.gameOver
                ? 'block'
                : 'none';
    }
}