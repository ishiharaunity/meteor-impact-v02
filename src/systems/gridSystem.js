import {
    GRID_SIZE
} from '../core/gameState.js';

export const occupiedTiles = new Set();

export const roadTiles = new Set();

export const capitalTiles = new Set();

export const collisionTiles = new Set();

export function tileKey(x, z) {

    return `${x},${z}`;
}

// =====================================================
// Square Area Check
// =====================================================

export function isAreaOccupied(
    startX,
    startZ,
    size
) {

    return isRectAreaOccupied(
        startX,
        startZ,
        size,
        size
    );
}

export function occupyArea(
    startX,
    startZ,
    size
) {

    occupyRectArea(
        startX,
        startZ,
        size,
        size
    );
}

// =====================================================
// Rect Area Check
// =====================================================

export function isRectAreaOccupied(
    startX,
    startZ,
    width,
    depth
) {

    for (
        let x = 0;
        x < width;
        x++
    ) {

        for (
            let z = 0;
            z < depth;
            z++
        ) {

            const key =
                tileKey(
                    startX + x,
                    startZ + z
                );

            if (
                occupiedTiles.has(key)
            ) {

                return true;
            }
        }
    }

    return false;
}

export function occupyRectArea(
    startX,
    startZ,
    width,
    depth
) {

    for (
        let x = 0;
        x < width;
        x++
    ) {

        for (
            let z = 0;
            z < depth;
            z++
        ) {

            occupiedTiles.add(
                tileKey(
                    startX + x,
                    startZ + z
                )
            );
        }
    }
}

export function removeOccupiedRect(
    startX,
    startZ,
    width,
    depth
) {

    for (
        let x = 0;
        x < width;
        x++
    ) {

        for (
            let z = 0;
            z < depth;
            z++
        ) {

            occupiedTiles.delete(
                tileKey(
                    startX + x,
                    startZ + z
                )
            );
        }
    }
}

// =====================================================
// Road Tiles
// =====================================================

export function addRoadTile(x, z) {

    roadTiles.add(
        tileKey(x, z)
    );
}

export function isRoadTile(x, z) {

    return roadTiles.has(
        tileKey(x, z)
    );
}

// =====================================================
// Capital Tiles
// =====================================================

export function addCapitalRect(
    startX,
    startZ,
    width,
    depth
) {

    for (
        let x = 0;
        x < width;
        x++
    ) {

        for (
            let z = 0;
            z < depth;
            z++
        ) {

            capitalTiles.add(
                tileKey(
                    startX + x,
                    startZ + z
                )
            );
        }
    }
}

export function isCapitalTile(x, z) {

    return capitalTiles.has(
        tileKey(x, z)
    );
}

// =====================================================
// Collision Tiles
// =====================================================

export function addCollisionRect(
    startX,
    startZ,
    width,
    depth
) {

    for (
        let x = 0;
        x < width;
        x++
    ) {

        for (
            let z = 0;
            z < depth;
            z++
        ) {

            collisionTiles.add(
                tileKey(
                    startX + x,
                    startZ + z
                )
            );
        }
    }
}

export function removeCollisionRect(
    startX,
    startZ,
    width,
    depth
) {

    for (
        let x = 0;
        x < width;
        x++
    ) {

        for (
            let z = 0;
            z < depth;
            z++
        ) {

            collisionTiles.delete(
                tileKey(
                    startX + x,
                    startZ + z
                )
            );
        }
    }
}

function worldToTile(value) {

    return Math.floor(
        value / GRID_SIZE
    );
}

export function isPlayerPositionBlocked(
    x,
    z,
    radius = 0.8
) {

    const points = [
        [x, z],
        [x + radius, z],
        [x - radius, z],
        [x, z + radius],
        [x, z - radius],
        [x + radius, z + radius],
        [x - radius, z + radius],
        [x + radius, z - radius],
        [x - radius, z - radius]
    ];

    for (
        const point of points
    ) {

        const tileX =
            worldToTile(point[0]);

        const tileZ =
            worldToTile(point[1]);

        if (
            collisionTiles.has(
                tileKey(tileX, tileZ)
            )
        ) {

            return true;
        }
    }

    return false;
}

export function isEnemyPositionBlocked(
    x,
    z,
    radius = 0.8
) {

    const points = [
        [x, z],
        [x + radius, z],
        [x - radius, z],
        [x, z + radius],
        [x, z - radius]
    ];

    for (
        const point of points
    ) {

        const tileX =
            worldToTile(point[0]);

        const tileZ =
            worldToTile(point[1]);

        if (
            collisionTiles.has(
                tileKey(tileX, tileZ)
            )
        ) {

            return true;
        }
    }

    return false;
}

// =====================================================
// Road Build Rule
// =====================================================

export function hasAdjacentRoadOrCapital(
    startX,
    startZ,
    width,
    depth
) {

    const adjacentTiles = [];

    for (
        let z = 0;
        z < depth;
        z++
    ) {

        adjacentTiles.push([
            startX - 1,
            startZ + z
        ]);

        adjacentTiles.push([
            startX + width,
            startZ + z
        ]);
    }

    for (
        let x = 0;
        x < width;
        x++
    ) {

        adjacentTiles.push([
            startX + x,
            startZ - 1
        ]);

        adjacentTiles.push([
            startX + x,
            startZ + depth
        ]);
    }

    for (
        const tile of adjacentTiles
    ) {

        const key =
            tileKey(
                tile[0],
                tile[1]
            );

        if (
            roadTiles.has(key) ||
            capitalTiles.has(key)
        ) {

            return true;
        }
    }

    return false;
}

// =====================================================
// Facility Road Adjacency Rule
// =====================================================

export function hasFullRoadAdjacent(
    startX,
    startZ,
    width,
    depth
) {

    let leftOK = true;
    let rightOK = true;
    let topOK = true;
    let bottomOK = true;

    for (
        let z = 0;
        z < depth;
        z++
    ) {

        if (
            !isRoadTile(
                startX - 1,
                startZ + z
            )
        ) {

            leftOK = false;
            break;
        }
    }

    for (
        let z = 0;
        z < depth;
        z++
    ) {

        if (
            !isRoadTile(
                startX + width,
                startZ + z
            )
        ) {

            rightOK = false;
            break;
        }
    }

    for (
        let x = 0;
        x < width;
        x++
    ) {

        if (
            !isRoadTile(
                startX + x,
                startZ - 1
            )
        ) {

            bottomOK = false;
            break;
        }
    }

    for (
        let x = 0;
        x < width;
        x++
    ) {

        if (
            !isRoadTile(
                startX + x,
                startZ + depth
            )
        ) {

            topOK = false;
            break;
        }
    }

    return (
        leftOK ||
        rightOK ||
        topOK ||
        bottomOK
    );
}