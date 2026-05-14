class GameOverScreen {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.visible = false;
    this.winner = null;
    this.timer = 0;
    this.flashTimer = 0;
  }

  show(winner) {
    this.visible = true;
    this.winner = winner;
    this.timer = 0;
    this.flashTimer = 0;
  }

  hide() {
    this.visible = false;
    this.winner = null;
    this.timer = 0;
  }

  draw() {
    if (!this.visible) return;
    const ctx = this.ctx;
    this.timer++;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, 800, 400);

    const borderX = 200;
    const borderY = 120;
    const borderW = 400;
    const borderH = 160;

    ctx.fillStyle = '#1a1a3a';
    ctx.fillRect(borderX, borderY, borderW, borderH);

    ctx.strokeStyle = '#4a4a8a';
    ctx.lineWidth = 3;
    ctx.strokeRect(borderX, borderY, borderW, borderH);

    for (let i = 0; i < borderW; i += 8) {
      ctx.fillStyle = '#2a2a5a';
      ctx.fillRect(borderX + i, borderY, 4, 3);
      ctx.fillRect(borderX + i, borderY + borderH - 3, 4, 3);
    }

    ctx.textAlign = 'center';

    const winnerColor = this.winner && this.winner.palette === 'red' ? '#E74C3C' : '#3498DB';
    const winnerName = this.winner ? this.winner.name : '???';

    ctx.fillStyle = '#F1C40F';
    ctx.font = '14px "Press Start 2P", monospace';
    ctx.fillText('BATTLE OVER', 400, 165);

    if (Math.floor(this.timer / 20) % 2 === 0) {
      ctx.fillStyle = winnerColor;
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.fillText(winnerName + ' WINS!', 400, 210);
    }

    ctx.fillStyle = '#888';
    ctx.font = '7px "Press Start 2P", monospace';

    if (Math.floor(this.timer / 30) % 2 === 0) {
      ctx.fillText('PRESS SPACE TO', 400, 255);
      ctx.fillText('PLAY AGAIN', 400, 268);
    }

    ctx.fillStyle = '#555';
    ctx.font = '5px "Press Start 2P", monospace';
    ctx.fillText('PIXEL MECHA BATTLE v1.0', 400, 390);
  }
}