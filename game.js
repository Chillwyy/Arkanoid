const CANVAS_MODE = document.getElementById('arkanoid');
const CTX = CANVAS_MODE.getContext('2d');

CTX.fillStyle = '#778899';
CTX.font = '16px book antiqua';

class Ball {
    constructor() {
        this.radius = 10;
        this.x = CANVAS_MODE.width / 2;
        this.y = CANVAS_MODE.height - 30;
        this.dx = 2;
        this.dy = -2;
    }

    draw() {
        CTX.beginPath();
        CTX.arc(this.x, this.y, this.radius, 0, Math.PI * 2, true);
        CTX.fill();
        CTX.closePath();
    }

    reset() {
        this.x = CANVAS_MODE.width / 2;
        this.y = CANVAS_MODE.height - 30;
        this.dx = 2;
        this.dy = -2;
    }
}

class Paddle {
    constructor() {
        this.width = 75;
        this.height = 15;
        this.x = (CANVAS_MODE.width - this.width) / 2;
    }

    draw() {
        CTX.beginPath();
        CTX.rect(
            this.x,
            CANVAS_MODE.height - this.height,
            this.width,
            this.height
        );
        CTX.fill();
        CTX.closePath();
    }

    move(mouseX) {
        if (mouseX > 0 && mouseX < CANVAS_MODE.width) {
            this.x = mouseX - this.width / 2;
        }
    }

    reset() {
        this.x = (CANVAS_MODE.width - this.width) / 2;
    }
}

class Brick {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
        this.status = 1;
    }
}

class Game {
    constructor() {
        this.BRIK_ROW_COUNT = 5;
        this.BRIK_COLUMN_COUNT = 3;

        this.BRIK_WIDTH = 75;
        this.BRIK_HEIGHT = 20;
        this.BRIK_PADDING = 10;
        this.BRIK_OFFSET = 30;

        this.score = 0;
        this.live = 3;

        this.ball = new Ball();
        this.paddle = new Paddle();

        this.briks = [];
        this.startTime = null;

        for (let c = 0; c < this.BRIK_COLUMN_COUNT; c++) {
            this.briks[c] = [];

            for (let r = 0; r < this.BRIK_ROW_COUNT; r++) {
                this.briks[c][r] = new Brick();
            }
        }

        this.startButton = document.getElementById('startButton');
        document.addEventListener(
            'mousemove',
            this.handleMouseMove.bind(this)
        );
        this.isStarted = false;

        this.startButton.addEventListener('click', () => {
            this.isStarted = true;
            this.startTime = Date.now();
            this.startButton.style.display = 'none';
        });

        // Устанавливаем имя игрока в отдельный элемент
        const playerNameTag = document.getElementById('playerNameTag');
        const playerName = localStorage.getItem('playerName') || '';
        playerNameTag.textContent = playerName;

        // Обработчик кнопки "В меню"
        const exitButton = document.getElementById('exitButton');
        exitButton.addEventListener('click', () => {
            window.location.href = 'menu.html';
        });
    }

    drawBriks() {
        for (let c = 0; c < this.BRIK_COLUMN_COUNT; c++) {
            for (let r = 0; r < this.BRIK_ROW_COUNT; r++) {
                if (this.briks[c][r].status === 1) {
                    const BRIK_X =
                        r * (this.BRIK_WIDTH + this.BRIK_PADDING) +
                        this.BRIK_OFFSET;

                    const BRIK_Y =
                        c * (this.BRIK_HEIGHT + this.BRIK_PADDING) +
                        this.BRIK_OFFSET;

                    this.briks[c][r].x = BRIK_X;
                    this.briks[c][r].y = BRIK_Y;

                    CTX.beginPath();
                    CTX.rect(
                        BRIK_X,
                        BRIK_Y,
                        this.BRIK_WIDTH,
                        this.BRIK_HEIGHT
                    );
                    CTX.fill();
                    CTX.closePath();
                }
            }
        }
    }
    drawTime() {
        if (!this.startTime) {
            CTX.fillText("Время: 0", CANVAS_MODE.width / 2 - 35, 20);
            return;
        }

        const seconds =
            Math.floor((Date.now() - this.startTime) / 1000);

        CTX.fillText(
            "Время: " + seconds,
            CANVAS_MODE.width / 2 - 35,
            20
        );
    }
    drawScore() {
        CTX.fillText('Счёт: ' + this.score, 8, 20);
    }

    drawLives() {
        CTX.fillText(
            'Жизней: ' + this.live,
            CANVAS_MODE.width - 85,
            20
        );
    }

    detectCollision() {
        for (let c = 0; c < this.BRIK_COLUMN_COUNT; c++) {
            for (let r = 0; r < this.BRIK_ROW_COUNT; r++) {
                let brik = this.briks[c][r];

                if (brik.status === 1) {
                    const isCollissionTrue =
                        this.ball.x + this.ball.radius > brik.x &&
                        this.ball.x - this.ball.radius < brik.x + this.BRIK_WIDTH &&
                        this.ball.y + this.ball.radius > brik.y &&
                        this.ball.y - this.ball.radius < brik.y + this.BRIK_HEIGHT;

                    if (isCollissionTrue) {
                        this.ball.dy = -this.ball.dy;
                        brik.status = 0;
                        this.score++;

                        if (
                            this.score ===
                            this.BRIK_ROW_COUNT * this.BRIK_COLUMN_COUNT
                        ) {
                            this.saveRecord();
                            alert('Вы победили');
                            window.location.href = 'menu.html';
                        }
                    }
                }
            }
        }
    }

    handleMouseMove(e) {
        if (!this.isStarted) {
            return;
        }

        const rect = CANVAS_MODE.getBoundingClientRect();
        const RELATIVE_X = e.clientX - rect.left;
        this.paddle.move(RELATIVE_X);
    }

    saveRecord() {
        const playerName = localStorage.getItem('playerName');
        let players = JSON.parse(localStorage.getItem('players')) || [];
        const player = players.find(p => p.name === playerName);

        if (player) {
            // Если новый счёт >= лучшего
            if (this.score >= player.bestScore) {
                // Если счёт больше, обновляем счёт
                if (this.score > player.bestScore) {
                    player.bestScore = this.score;
                }
                // В любом случае обновляем время (если игра начата)
                if (this.startTime) {
                    player.bestTime = Math.floor((Date.now() - this.startTime) / 1000);
                }
                localStorage.setItem('players', JSON.stringify(players));
            }
        }
    }

    draw() {
        CTX.clearRect(
            0,
            0,
            CANVAS_MODE.width,
            CANVAS_MODE.height
        );

        this.ball.draw();
        this.paddle.draw();
        this.drawBriks();
        this.drawScore();
        this.drawLives();
        this.drawTime();

        if (!this.isStarted) {
            requestAnimationFrame(this.draw.bind(this));
            return;
        }

        this.detectCollision();

        if (
            this.ball.x + this.ball.dx < this.ball.radius ||
            this.ball.x + this.ball.dx >
            CANVAS_MODE.width - this.ball.radius
        ) {
            this.ball.dx = -this.ball.dx;
        }

        if (
            this.ball.y + this.ball.dy <
            this.ball.radius
        ) {
            this.ball.dy = -this.ball.dy;
        }

        if (
            this.ball.y + this.ball.dy >
            CANVAS_MODE.height - this.ball.radius
        ) {
            if (
                this.ball.x > this.paddle.x &&
                this.ball.x < this.paddle.x + this.paddle.width
            ) {
                const hitPos =
                    (this.ball.x - (this.paddle.x + this.paddle.width / 2))
                    / (this.paddle.width / 2);

                const speed = 4;

                this.ball.dx = hitPos * 3;
                this.ball.dy = -Math.sqrt(speed * speed - this.ball.dx * this.ball.dx);

            } else {
                this.live--;

                if (this.live === 0) {
                    this.saveRecord();
                    alert('Игра закончена');
                    window.location.href = 'menu.html';
                } else {
                    this.ball.reset();
                    this.paddle.reset();
                }
            }
        }

        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        requestAnimationFrame(this.draw.bind(this));
    }
}

const game = new Game();
game.draw();