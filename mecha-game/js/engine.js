class GameEngine {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.input = new InputManager();
    this.background = new BackgroundRenderer(this.canvas);
    this.hud = new HUDRenderer(this.canvas);
    this.gameOver = new GameOverScreen(this.canvas);

    this.player1 = null;
    this.player2 = null;
    this.gameRunning = false;
    this.time = 0;
    this.gameEnded = false;
  }

  init() {
    this.player1 = new Mecha(
      100, 240 - 16 * PIXEL_SIZE,
      'red', 1,
      {
        left: 'KeyA',
        right: 'KeyD',
        jump: 'KeyW',
        attack: 'KeyF',
        defend: 'KeyG',
      },
      'MECHA-R'
    );

    this.player2 = new Mecha(
      800 - 100 - 16 * PIXEL_SIZE, 240 - 16 * PIXEL_SIZE,
      'blue', -1,
      {
        left: 'ArrowLeft',
        right: 'ArrowRight',
        jump: 'ArrowUp',
        attack: 'KeyJ',
        defend: 'KeyK',
      },
      'MECHA-B'
    );

    this.gameRunning = true;
    this.gameEnded = false;
    this.gameOver.hide();
  }

  reset() {
    this.init();
  }

  gameLoop() {
    if (!this.gameRunning) return;

    this.time++;

    if (!this.gameEnded) {
      this.update();
    }

    this.draw();

    if (this.gameEnded) {
      this.gameOver.draw();
      if (this.input.wasJustPressed('Space')) {
        this.reset();
      }
    }

    requestAnimationFrame(() => this.gameLoop());
  }

  update() {
    this.player1.update(this.input, this.player2);
    this.player2.update(this.input, this.player1);

    this.checkBoundaryPush();

    if (this.player1.hp <= 0) {
      this.gameEnded = true;
      this.gameOver.show(this.player2);
    } else if (this.player2.hp <= 0) {
      this.gameEnded = true;
      this.gameOver.show(this.player1);
    }
  }

  checkBoundaryPush() {
    const overlap = Math.min(
      this.player1.x + this.player1.width - this.player2.x,
      this.player2.x + this.player2.width - this.player1.x
    );

    if (overlap > 0 &&
        this.player1.x < this.player2.x + this.player2.width &&
        this.player1.x + this.player1.width > this.player2.x) {
      const push = overlap / 2;
      this.player1.x -= push;
      this.player2.x += push;

      this.player1.x = Math.max(20, Math.min(780 - this.player1.width, this.player1.x));
      this.player2.x = Math.max(20, Math.min(780 - this.player2.width, this.player2.x));
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, 800, 400);
    this.background.draw(this.time);
    this.player1.draw(this.ctx);
    this.player2.draw(this.ctx);
    this.hud.draw(this.player1, this.player2);
  }
}