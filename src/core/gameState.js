export const GRID_SIZE = 4;
export const MAP_SIZE = 30;

export const RAID_INTERVAL = 60;

export const gameState = {
    // ===== Game Flow =====
    gameStarted: false,
    gameOver: false,
    victory: false,
    debugMode: false,

    // ===== Difficulty =====
    // 'easy' | 'normal' | 'hard'
    difficulty: 'normal',

    // ===== Raid =====
    raidTimer: RAID_INTERVAL,
    inRaid: false,
    waveCount: 0,

    // ===== Restart =====
    restartHoldTime: 0,
    restartRequiredTime: 3,

    // ===== Building =====
    currentBuilding: 'road',
    currentTier: 1,

    // ===== Parameters =====
    funds: 1000,
    residents: 3,
    power: 0,

    // ===== Building Counts =====
    roadCount: 0,
    houseCount: 0,
    turretCount: 0,
    mineCount: 0,
    generatorCount: 0,
    labCount: 0,

    // ===== Research =====
    researchProgress: 0,

    // ===== Message Flags =====
    labUnlockMessageShown: false,

    // ===== Objects =====
    buildings: [],
    enemies: [],
    defenseTargets: [],
    turrets: [],

    capital: null
};