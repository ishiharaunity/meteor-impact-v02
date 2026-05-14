import {
    formatMoney
} from './uiFormat.js';

import {
    getBuildingNameFromData
} from './uiData.js';

export function updateHUD(
    gameState,
    debugModeText = ''
) {

    const timer =
        document.getElementById(
            'timer'
        );

    if (!timer) return;

    timer.innerHTML =
        `
        TIER : ${gameState.currentTier}
        <br>
        BUILD : ${getBuildingNameFromData(gameState.currentBuilding)}
        
        <div class="resource-panel">
            <div class="resource-line" id="funds-line">
                資金 : ${formatMoney(gameState.funds)}
            </div>
            <div class="resource-line" id="residents-line">
                住民 : ${gameState.residents} 人
            </div>
            <div class="resource-line" id="power-line">
                電力 : ${gameState.power} kWh
            </div>
            <div class="resource-line">
                研究 : ${Math.floor(gameState.researchProgress)}%
            </div>
            <div class="resource-line">
                WAVE : ${gameState.waveCount}
            </div>
        </div>

        ${debugModeText}
        `;
}

export function showResourceChangeText(changes) {

    if (!changes) return;

    showSingleResourceChange(
        'funds-line',
        changes.funds,
        '万円'
    );

    showSingleResourceChange(
        'residents-line',
        changes.residents,
        '人'
    );

    showSingleResourceChange(
        'power-line',
        changes.power,
        'kWh'
    );
}

function showSingleResourceChange(
    lineId,
    value,
    suffix
) {

    if (
        !value ||
        value <= 0
    ) {

        return;
    }

    const line =
        document.getElementById(
            lineId
        );

    if (!line) return;

    const old =
        line.querySelector(
            '.resource-change'
        );

    if (old) old.remove();

    const element =
        document.createElement('span');

    element.className =
        'resource-change';

    element.textContent =
        `+${value}${suffix}`;

    line.appendChild(element);

    setTimeout(() => {

        element.remove();

    }, 1150);
}