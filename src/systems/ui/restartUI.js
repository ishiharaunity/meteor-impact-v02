export function createRestartPanel() {

    const panel =
        document.createElement('div');

    panel.id =
        'restart-panel';

    panel.innerHTML =
        `
        <div>
            タイトルに戻る：Rキー
        </div>

        <svg id="restart-circle" viewBox="0 0 36 36">
            <circle
                id="restart-circle-bg"
                cx="18"
                cy="18"
                r="15.9">
            </circle>

            <circle
                id="restart-circle-fill"
                cx="18"
                cy="18"
                r="15.9">
            </circle>
        </svg>
        `;

    document.body.appendChild(
        panel
    );
}

export function updateRestartUI(gameState) {

    const panel =
        document.getElementById(
            'restart-panel'
        );

    const fill =
        document.getElementById(
            'restart-circle-fill'
        );

    if (
        !panel ||
        !fill
    ) {

        return;
    }

    if (!gameState.gameStarted) {

        panel.style.display =
            'none';

        return;
    }

    panel.style.display =
        'flex';

    const ratio =
        Math.max(
            0,
            Math.min(
                1,
                gameState.restartHoldTime /
                gameState.restartRequiredTime
            )
        );

    fill.style.strokeDashoffset =
        `${100 - ratio * 100}`;
}