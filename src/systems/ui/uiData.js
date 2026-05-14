export const BUILDING_UI_DATA = [
    {
        key: '1',
        type: 'road',
        name: '道路',
        icon: '🛣️',
        tier: 1,
        cost: 1,
        residentChange: 0,
        powerChange: 0,
        description: '一般的な道路です。\n隣接したマスには施設を建てることができます。'
    },
    {
        key: '2',
        type: 'house',
        name: '住宅',
        icon: '🏠',
        tier: 1,
        cost: 100,
        residentChange: 5,
        powerChange: 0,
        description: '新しい市民が５人やってきます！'
    },
    {
        key: '3',
        type: 'mine',
        name: '鉱山',
        icon: '⛏️',
        tier: 1,
        cost: 250,
        residentChange: -2,
        powerChange: 0,
        description: '１秒ごとに２０万円を稼ぎます。'
    },
    {
        key: '4',
        type: 'turret',
        name: 'タレット',
        icon: '🔫',
        tier: 1,
        cost: 400,
        residentChange: 0,
        powerChange: 0,
        description: '銃を撃って敵を撃退することができます。'
    },
    {
        key: '5',
        type: 'generator',
        name: '発電所',
        icon: '⚡',
        tier: 2,
        cost: 1000,
        residentChange: -5,
        powerChange: 200,
        description: '２００kWh発電します。'
    },
    {
        key: '6',
        type: 'lab',
        name: '研究所',
        icon: '🔬',
        tier: 2,
        cost: 1000,
        residentChange: -5,
        powerChange: -300,
        description: 'シールドの研究を進めます。'
    }
];

export function getBuildingNameFromData(type) {

    const item =
        BUILDING_UI_DATA.find(
            (data) => data.type === type
        );

    return item
        ? item.name
        : type;
}