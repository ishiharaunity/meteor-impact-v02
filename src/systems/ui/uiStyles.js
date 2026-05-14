export function injectUIStyles() {

    const style =
        document.createElement('style');

    style.innerHTML =
        `
        #timer {
            position: absolute;
            top: 82px;
            left: 20px;
            color: white;
            font-size: 18px;
            z-index: 10;
            font-family: monospace;
            text-shadow: 0 0 8px black;
            line-height: 1.45;
            pointer-events: none;
        }

        #time-panel {
            position: absolute;
            top: 18px;
            left: 50%;
            transform: translateX(-50%);
            width: 560px;
            z-index: 15;
            font-family: monospace;
            color: white;
            text-align: center;
            pointer-events: none;
            text-shadow: 0 0 8px black;
        }

        #time-label {
            font-size: 26px;
            margin-bottom: 8px;
            letter-spacing: 0.08em;
            font-weight: bold;
        }

        #skip-hint {
            margin-top: 8px;
            font-size: 15px;
            color: #ffeeaa;
            text-shadow: 0 0 8px black;
        }

        #time-bar-frame {
            width: 100%;
            height: 22px;
            background: rgba(0, 0, 0, 0.62);
            border: 2px solid rgba(255, 255, 255, 0.55);
            border-radius: 999px;
            overflow: hidden;
            box-shadow:
                0 0 14px rgba(0, 0, 0, 0.75),
                inset 0 0 10px rgba(255, 255, 255, 0.12);
        }

        #time-bar-frame.warning {
            animation: timeWarningBlink 0.55s infinite alternate;
        }

        @keyframes timeWarningBlink {
            0% {
                border-color: rgba(255, 80, 80, 0.45);
                box-shadow:
                    0 0 8px rgba(255, 40, 40, 0.3),
                    inset 0 0 10px rgba(255, 255, 255, 0.1);
            }

            100% {
                border-color: rgba(255, 40, 40, 1.0);
                box-shadow:
                    0 0 24px rgba(255, 40, 40, 0.95),
                    inset 0 0 14px rgba(255, 80, 80, 0.35);
            }
        }

        #time-bar-fill {
            height: 100%;
            width: 100%;
            background: linear-gradient(
                90deg,
                #aa3333,
                #b8a846,
                #2f8faa
            );
            transition: width 0.12s linear;
        }

        #time-bar-fill.raid {
            background: linear-gradient(
                90deg,
                #555555,
                #888888,
                #bbbbbb
            );
        }

        .resource-panel {
            margin-top: 10px;
            padding: 10px 12px;
            background: rgba(0, 0, 0, 0.48);
            border: 1px solid rgba(255, 255, 255, 0.18);
            border-radius: 8px;
            box-shadow: 0 0 12px rgba(0, 0, 0, 0.35);
        }

        .resource-line {
            position: relative;
            min-width: 190px;
        }

        .resource-change {
            position: absolute;
            left: 155px;
            top: 0;
            color: #ffee88;
            font-weight: bold;
            text-shadow: 0 0 8px black;
            animation: resourceChangeFade 1.15s ease-out forwards;
            white-space: nowrap;
        }

        @keyframes resourceChangeFade {
            0% {
                opacity: 1;
            }

            70% {
                opacity: 1;
            }

            100% {
                opacity: 0;
            }
        }

        #hotbar {
            position: absolute;
            left: 50%;
            bottom: 22px;
            transform: translateX(-50%);
            display: flex;
            gap: 8px;
            z-index: 40;
            font-family: monospace;
            pointer-events: auto;
        }

        .hotbar-slot {
            position: relative;
            width: 76px;
            height: 76px;
            background: rgba(10, 15, 22, 0.78);
            border: 2px solid rgba(180, 220, 255, 0.35);
            border-radius: 10px;
            box-shadow: 0 0 14px rgba(0, 0, 0, 0.55);
            color: white;
            text-align: center;
            user-select: none;
            cursor: pointer;
        }

        .hotbar-slot.active {
            border-color: #ffee88;
            box-shadow:
                0 0 12px rgba(255, 238, 136, 0.85),
                0 0 24px rgba(255, 238, 136, 0.35);
        }

        .hotbar-key {
            position: absolute;
            top: 4px;
            left: 6px;
            font-size: 14px;
            color: #ffee88;
        }

        .hotbar-icon {
            margin-top: 15px;
            font-size: 28px;
            pointer-events: none;
        }

        .hotbar-name {
            margin-top: 2px;
            font-size: 12px;
            pointer-events: none;
        }

        .hotbar-tooltip {
            display: none;
            position: absolute;
            left: 50%;
            bottom: 88px;
            transform: translateX(-50%);
            min-width: 230px;
            padding: 12px 14px;
            background: rgba(0, 0, 0, 0.9);
            border: 1px solid rgba(255, 255, 255, 0.25);
            border-radius: 8px;
            color: white;
            font-size: 12px;
            line-height: 1.6;
            text-align: left;
            white-space: normal;
            pointer-events: none;
            box-shadow: 0 0 14px rgba(0, 0, 0, 0.6);
        }

        .hotbar-slot:hover .hotbar-tooltip {
            display: block;
        }

        .tooltip-title {
            font-size: 16px;
            font-weight: bold;
            color: #ffee88;
            margin-bottom: 6px;
        }

        .tooltip-section {
            margin-top: 10px;
        }

        .locked {
            opacity: 0.38;
            filter: grayscale(1);
        }

        .fly-text {
            position: absolute;
            z-index: 80;
            color: #ffdddd;
            background: rgba(0, 0, 0, 0.75);
            border: 1px solid rgba(255, 120, 120, 0.45);
            border-radius: 8px;
            padding: 8px 10px;
            font-size: 15px;
            font-family: monospace;
            line-height: 1.45;
            pointer-events: none;
            transform: translate(-50%, -100%);
            animation: flyTextAnim 1.25s ease-out forwards;
            text-shadow: 0 0 6px black;
            white-space: nowrap;
        }

        .fly-text.success {
            color: #ffeeaa;
            background: transparent;
            border: none;
            padding: 0;
            text-shadow:
                0 0 6px black,
                0 0 10px rgba(255, 238, 136, 0.75);
        }

        @keyframes flyTextAnim {
            0% {
                opacity: 1;
                transform: translate(-50%, -100%) translateY(0);
            }

            100% {
                opacity: 0;
                transform: translate(-50%, -100%) translateY(-38px);
            }
        }

        #center-message {
            position: absolute;
            left: 50%;
            top: 50%;
            z-index: 90;
            transform: translate(-50%, -50%);
            display: none;
            padding: 22px 32px;
            color: white;
            font-size: 28px;
            font-family: monospace;
            text-align: center;
            background: rgba(0, 0, 0, 0.78);
            border: 1px solid rgba(140, 220, 255, 0.55);
            border-radius: 14px;
            box-shadow: 0 0 30px rgba(80, 180, 255, 0.5);
            text-shadow: 0 0 8px black;
            white-space: pre-line;
            pointer-events: none;
        }

        #victory-message {
            position: absolute;
            left: 50%;
            top: 44%;
            z-index: 120;
            transform: translate(-50%, -50%) scale(0.15);
            display: none;
            color: #f8e6a0;
            font-size: 86px;
            font-family: serif;
            font-weight: bold;
            letter-spacing: 0.12em;
            text-shadow:
                0 0 12px #ffffff,
                0 0 28px #6cc6ff,
                0 0 48px #2d5cff;
            animation: victoryZoom 1.35s ease-out forwards;
            pointer-events: none;
        }

        @keyframes victoryZoom {
            0% {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.15);
                filter: blur(8px);
            }

            55% {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1.18);
                filter: blur(0);
            }

            100% {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1.0);
                filter: blur(0);
            }
        }

        .enemy-indicator {
            position: absolute;
            z-index: 110;
            width: 0;
            height: 0;
            pointer-events: none;
            filter:
                drop-shadow(0 0 6px rgba(255, 60, 60, 0.9))
                drop-shadow(0 0 12px rgba(0, 0, 0, 0.8));
        }

        .enemy-indicator::before {
            content: '';
            display: block;
            width: 0;
            height: 0;
            border-left: 14px solid transparent;
            border-right: 14px solid transparent;
            border-bottom: 28px solid #ff4444;
            transform: translate(-14px, -14px);
        }

        #title-screen {
            position: absolute;
            inset: 0;
            z-index: 200;
            background:
                radial-gradient(circle at center, rgba(60, 120, 180, 0.28), rgba(0, 0, 0, 0.92)),
                linear-gradient(180deg, rgba(10, 20, 35, 0.95), rgba(0, 0, 0, 0.98));
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-family: monospace;
        }

        .title-menu {
            text-align: center;
        }

        .game-title {
            font-size: 58px;
            letter-spacing: 0.08em;
            margin-bottom: 10px;
            color: #9fe8ff;
            text-shadow:
                0 0 12px rgba(120, 220, 255, 0.9),
                0 0 34px rgba(60, 160, 255, 0.45);
        }

        .game-subtitle {
            font-size: 18px;
            margin-bottom: 38px;
            color: #ffeeaa;
        }

        .title-button {
            width: 260px;
            margin: 14px auto;
            padding: 14px 20px;
            border: 1px solid rgba(180, 230, 255, 0.55);
            border-radius: 10px;
            background: rgba(5, 18, 32, 0.76);
            color: white;
            font-size: 22px;
            cursor: pointer;
            box-shadow: 0 0 18px rgba(80, 180, 255, 0.25);
        }

        .title-button:hover {
            background: rgba(40, 110, 160, 0.8);
            box-shadow: 0 0 28px rgba(120, 220, 255, 0.55);
        }

        #rules-book {
            display: none;
            width: 720px;
            min-height: 460px;
            padding: 38px 50px;
            color: #2b1b10;
            background:
                linear-gradient(90deg, rgba(120, 75, 40, 0.2), transparent 8%, transparent 92%, rgba(120, 75, 40, 0.22)),
                linear-gradient(180deg, #f3e2bd, #dcc28c);
            border: 10px solid #5b3922;
            border-radius: 18px;
            box-shadow:
                inset 0 0 40px rgba(90, 50, 20, 0.35),
                0 0 40px rgba(0, 0, 0, 0.75);
            text-align: left;
            position: relative;
        }

        #rules-book::before {
            content: "📖";
            position: absolute;
            top: 18px;
            right: 28px;
            font-size: 48px;
            opacity: 0.55;
        }

        .rules-title {
            font-size: 34px;
            margin-bottom: 24px;
            font-weight: bold;
        }

        .rules-text {
            font-size: 22px;
            line-height: 1.85;
            white-space: pre-line;
        }

        #rules-back-button {
            display: none;
            position: absolute;
            left: 50%;
            bottom: 42px;
            transform: translateX(-50%);
            z-index: 210;
        }

        #restart-panel {
            position: absolute;
            top: 18px;
            right: 22px;
            z-index: 70;
            display: none;
            align-items: center;
            gap: 12px;
            color: white;
            font-family: monospace;
            font-size: 18px;
            text-shadow: 0 0 8px black;
            background: rgba(0, 0, 0, 0.42);
            border: 1px solid rgba(255, 255, 255, 0.22);
            border-radius: 12px;
            padding: 10px 12px;
            pointer-events: none;
        }

        #restart-circle {
            width: 42px;
            height: 42px;
            transform: rotate(-90deg);
        }

        #restart-circle-bg {
            fill: none;
            stroke: rgba(255, 255, 255, 0.22);
            stroke-width: 5;
        }

        #restart-circle-fill {
            fill: none;
            stroke: #ff7777;
            stroke-width: 5;
            stroke-linecap: round;
            stroke-dasharray: 100;
            stroke-dashoffset: 100;
        }
        `;

    document.head.appendChild(style);
}