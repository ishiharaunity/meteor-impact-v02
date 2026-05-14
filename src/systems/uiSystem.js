import {
    injectUIStyles
} from './ui/uiStyles.js';

import {
    createTitleScreen,
    hideTitleScreen as hideTitleScreenInternal
} from './ui/titleUI.js';

import {
    createTimePanel,
    updateTimeBar
} from './ui/timeUI.js';

import {
    createHotbar,
    updateHotbar
} from './ui/hotbarUI.js';

import {
    createMessageElements,
    showFloatingText as showFloatingTextInternal,
    showWorldFloatingText as showWorldFloatingTextInternal,
    showCenterMessage as showCenterMessageInternal,
    showVictoryMessage as showVictoryMessageInternal
} from './ui/messageUI.js';

import {
    createRestartPanel,
    updateRestartUI as updateRestartUIInternal
} from './ui/restartUI.js';

import {
    updateHUD,
    showResourceChangeText as showResourceChangeTextInternal
} from './ui/hudUI.js';

import {
    getBuildingNameFromData
} from './ui/uiData.js';

let uiInitialized = false;
let hotbarSelectHandler = null;
let startGameHandler = null;

// =====================================================
// Init
// =====================================================

function initUI() {

    if (uiInitialized) {

        return;
    }

    uiInitialized = true;

    injectUIStyles();

    createTitleScreen(
        () => startGameHandler
    );

    createTimePanel();

    createHotbar(
        () => hotbarSelectHandler
    );

    createMessageElements();

    createRestartPanel();
}

// =====================================================
// Public Handlers
// =====================================================

export function setHotbarSelectHandler(handler) {

    hotbarSelectHandler = handler;
}

export function setStartGameHandler(handler) {

    startGameHandler = handler;
}

export function getBuildingName(type) {

    return getBuildingNameFromData(type);
}

// =====================================================
// Public Messages
// =====================================================

export function showFloatingText(
    messages,
    x,
    y,
    variant = 'error'
) {

    initUI();

    showFloatingTextInternal(
        messages,
        x,
        y,
        variant
    );
}

export function showWorldFloatingText(
    worldPosition,
    camera,
    messages,
    variant = 'success'
) {

    initUI();

    showWorldFloatingTextInternal(
        worldPosition,
        camera,
        messages,
        variant
    );
}

export function showCenterMessage(
    text,
    duration = 1600
) {

    initUI();

    showCenterMessageInternal(
        text,
        duration
    );
}

export function showVictoryMessage() {

    initUI();

    showVictoryMessageInternal();
}

export function showResourceChangeText(changes) {

    initUI();

    showResourceChangeTextInternal(
        changes
    );
}

// =====================================================
// Title / Restart
// =====================================================

export function hideTitleScreen() {

    hideTitleScreenInternal();
}

export function updateRestartUI(gameState) {

    initUI();

    updateRestartUIInternal(gameState);
}

// =====================================================
// Update UI
// =====================================================

export function updateUI(gameState) {

    initUI();

    updateTimeBar(gameState);

    updateRestartUIInternal(gameState);

    const debugText =
        gameState.debugMode
            ? `
            <div class="debug-text">
            DEBUG MODE
            <br>
            U : 襲撃まで -10秒
            <br>
            I : 襲撃まで -30秒
            <br>
            O : 即WAVE開始
            <br>
            P : 首都HPを1にする
            </div>
            `
            : '';

    updateHUD(
        gameState,
        debugText
    );

    updateHotbar(gameState);
}