export function createMessageElements() {

    const centerMessage =
        document.createElement('div');

    centerMessage.id =
        'center-message';

    document.body.appendChild(
        centerMessage
    );

    const victoryMessage =
        document.createElement('div');

    victoryMessage.id =
        'victory-message';

    victoryMessage.textContent =
        'VICTORY';

    document.body.appendChild(
        victoryMessage
    );
}

export function showFloatingText(
    messages,
    x,
    y,
    variant = 'error'
) {

    const text =
        Array.isArray(messages)
            ? messages.join('<br>')
            : messages;

    const element =
        document.createElement('div');

    element.className =
        variant === 'success'
            ? 'fly-text success'
            : 'fly-text';

    element.innerHTML =
        text;

    element.style.left =
        `${x}px`;

    element.style.top =
        `${y}px`;

    document.body.appendChild(
        element
    );

    setTimeout(() => {

        element.remove();

    }, 1300);
}

export function showWorldFloatingText(
    worldPosition,
    camera,
    messages,
    variant = 'success'
) {

    const projected =
        worldPosition.clone();

    projected.project(camera);

    const x =
        (projected.x * 0.5 + 0.5) *
        window.innerWidth;

    const y =
        (-projected.y * 0.5 + 0.5) *
        window.innerHeight;

    showFloatingText(
        messages,
        x,
        y,
        variant
    );
}

export function showCenterMessage(
    text,
    duration = 1600
) {

    const element =
        document.getElementById(
            'center-message'
        );

    if (!element) return;

    element.textContent =
        text;

    element.style.display =
        'block';

    if (duration !== null) {

        setTimeout(() => {

            element.style.display =
                'none';

        }, duration);
    }
}

export function showVictoryMessage() {

    const element =
        document.getElementById(
            'victory-message'
        );

    if (!element) return;

    element.style.display =
        'block';

    element.style.animation =
        'none';

    element.offsetHeight;

    element.style.animation =
        'victoryZoom 1.35s ease-out forwards';
}