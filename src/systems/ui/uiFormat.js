export function toFullWidthNumber(value) {

    return String(value).replace(
        /[0-9]/g,
        (char) => {
            return String.fromCharCode(
                char.charCodeAt(0) + 0xFEE0
            );
        }
    );
}

export function formatMoney(value) {

    if (value >= 10000) {

        const oku =
            value / 10000;

        if (Number.isInteger(oku)) {

            return `${oku}億円`;
        }

        return `${oku.toFixed(1)}億円`;
    }

    return `${Math.floor(value)}万円`;
}

export function formatMoneyFullWidth(value) {

    return toFullWidthNumber(
        formatMoney(value)
    );
}

export function formatDescription(text) {

    return toFullWidthNumber(text)
        .replace(/\n/g, '<br>');
}

export function getAliveEnemyCount(gameState) {

    return gameState.enemies.filter(
        (enemy) =>
            !enemy.destroyed &&
            !enemy.dying &&
            !enemy.removed
    ).length;
}