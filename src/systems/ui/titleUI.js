export function createTitleScreen(getStartGameHandler) {

    const titleScreen =
        document.createElement('div');

    titleScreen.id =
        'title-screen';

    titleScreen.innerHTML =
        `
        <div class="title-menu" id="title-menu">
            <div class="game-title">
                Meteor Impact
            </div>

            <div class="game-subtitle">
                CITY DEFENSE PROJECT
            </div>

            <div class="title-button" id="play-button">
                ゲームをプレイ
            </div>

            <div class="title-button" id="rules-button">
                ルール説明
            </div>
        </div>

        <div class="title-menu" id="difficulty-menu" style="display:none;">
            <div class="game-title">
                Difficulty
            </div>

            <div class="game-subtitle">
                難易度を選択してください
            </div>

            <div class="title-button difficulty-button" data-difficulty="easy">
                Easy
            </div>

            <div class="title-button difficulty-button" data-difficulty="normal">
                Normal
            </div>

            <div class="title-button difficulty-button" data-difficulty="hard">
                Hard
            </div>

            <div class="title-button" id="difficulty-back-button">
                戻る
            </div>
        </div>

        <div id="rules-book">
            <div class="rules-title">
                ルール説明
            </div>

            <div class="rules-text">
一定時間ごとにゾンビが襲撃してくる！
街を発展させ、首都を守り抜こう！

・操作方法
カメラ操作：WASDキー
建物の選択：１～６の数字キー｜クリックで選択
建設：右クリック
            </div>
        </div>

        <div class="title-button" id="rules-back-button">
            戻る
        </div>
        `;

    document.body.appendChild(
        titleScreen
    );

    const titleMenu =
        titleScreen.querySelector(
            '#title-menu'
        );

    const difficultyMenu =
        titleScreen.querySelector(
            '#difficulty-menu'
        );

    const rulesBook =
        titleScreen.querySelector(
            '#rules-book'
        );

    const playButton =
        titleScreen.querySelector(
            '#play-button'
        );

    const rulesButton =
        titleScreen.querySelector(
            '#rules-button'
        );

    const rulesBackButton =
        titleScreen.querySelector(
            '#rules-back-button'
        );

    const difficultyBackButton =
        titleScreen.querySelector(
            '#difficulty-back-button'
        );

    const difficultyButtons =
        titleScreen.querySelectorAll(
            '.difficulty-button'
        );

    playButton.addEventListener(
        'click',
        () => {

            titleMenu.style.display =
                'none';

            difficultyMenu.style.display =
                'block';
        }
    );

    rulesButton.addEventListener(
        'click',
        () => {

            titleMenu.style.display =
                'none';

            rulesBook.style.display =
                'block';

            rulesBackButton.style.display =
                'block';
        }
    );

    rulesBackButton.addEventListener(
        'click',
        () => {

            titleMenu.style.display =
                'block';

            rulesBook.style.display =
                'none';

            rulesBackButton.style.display =
                'none';
        }
    );

    difficultyBackButton.addEventListener(
        'click',
        () => {

            difficultyMenu.style.display =
                'none';

            titleMenu.style.display =
                'block';
        }
    );

    for (
        const button of difficultyButtons
    ) {

        button.addEventListener(
            'click',
            () => {

                const handler =
                    getStartGameHandler();

                const difficulty =
                    button.dataset.difficulty;

                if (handler) {

                    handler(difficulty);
                }
            }
        );
    }
}

export function hideTitleScreen() {

    const titleScreen =
        document.getElementById(
            'title-screen'
        );

    if (titleScreen) {

        titleScreen.style.display =
            'none';
    }
}