import {
    BUILDING_UI_DATA
} from './uiData.js';

import {
    formatMoneyFullWidth,
    formatDescription,
    toFullWidthNumber
} from './uiFormat.js';

export function createHotbar(getHotbarSelectHandler) {

    const hotbar =
        document.createElement('div');

    hotbar.id =
        'hotbar';

    document.body.appendChild(
        hotbar
    );

    createHotbarSlots(hotbar);

    hotbar.addEventListener(
        'click',
        (event) => {

            const slot =
                event.target.closest(
                    '.hotbar-slot'
                );

            if (!slot) return;

            const type =
                slot.dataset.type;

            const handler =
                getHotbarSelectHandler();

            if (
                handler &&
                type
            ) {

                handler(type);
            }
        }
    );
}

function createHotbarSlots(hotbar) {

    hotbar.innerHTML = '';

    for (
        const item of BUILDING_UI_DATA
    ) {

        const slot =
            document.createElement('div');

        slot.className =
            'hotbar-slot';

        slot.dataset.type =
            item.type;

        slot.innerHTML =
            `
            <div class="hotbar-key">
                ${item.key}
            </div>

            <div class="hotbar-icon">
                ${item.icon}
            </div>

            <div class="hotbar-name">
                ${item.name}
            </div>

            <div class="hotbar-tooltip"></div>
            `;

        hotbar.appendChild(
            slot
        );
    }
}

export function updateHotbar(gameState) {

    const hotbar =
        document.getElementById(
            'hotbar'
        );

    if (!hotbar) return;

    for (
        const item of BUILDING_UI_DATA
    ) {

        const slot =
            hotbar.querySelector(
                `[data-type="${item.type}"]`
            );

        if (!slot) continue;

        slot.classList.toggle(
            'active',
            item.type ===
            gameState.currentBuilding
        );

        slot.classList.toggle(
            'locked',
            gameState.currentTier <
            item.tier
        );

        const tooltip =
            slot.querySelector(
                '.hotbar-tooltip'
            );

        if (tooltip) {

            tooltip.innerHTML =
                createTooltipHTML(item);
        }
    }
}

function createTooltipHTML(item) {

    return `
        <div class="tooltip-title">
            説明
        </div>
        ${formatDescription(item.description)}

        <div class="tooltip-section">
            <div class="tooltip-title">
                コスト
            </div>
            ${createCostLines(item)}
        </div>
    `;
}

function createCostLines(item) {

    const lines = [];

    lines.push(
        `資金：${formatMoneyFullWidth(item.cost)}`
    );

    if (item.residentChange < 0) {

        lines.push(
            `住民：${toFullWidthNumber(Math.abs(item.residentChange))}人`
        );
    }

    if (item.powerChange < 0) {

        lines.push(
            `電力：${toFullWidthNumber(Math.abs(item.powerChange))}kWh`
        );
    }

    return lines.join('<br>');
}