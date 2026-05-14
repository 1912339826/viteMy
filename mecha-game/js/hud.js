class HUDRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  draw(player1, player2) {
    this.drawHealthBar(player1, 20, 12, 300, player1.name, '#E74C3C', '#C0392B');
    this.drawHealthBar(player2, 480, 12, 300, player2.name, '#3498DB', '#2980B9');

    this.drawControls();
    this.drawCenterDivider();
  }

  drawHealthBar(player, x, y, w, name, color, darkColor) {
    const ctx = this.ctx;
    const h = 22;
    const barH = 14;

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#333';
    ctx.fillRect(x + 4, y + 4, w - 8, barH);

    const hpRatio = player.hp / player.maxHp;
    const hpWidth = (w - 8) * hpRatio;

    const hpGrad = ctx.createLinearGradient(x + 4, 0, x + 4 + hpWidth, 0);
    hpGrad.addColorStop(0, color);
    hpGrad.addColorStop(1, darkColor);
    ctx.fillStyle = hpGrad;
    ctx.fillRect(x + 4, y + 4, hpWidth, barH);

    if (hpWidth > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(x + 4, y + 4, hpWidth, barH / 2);
    }

    ctx.fillStyle = '#aaa';
    ctx.font = '8px "Press Start 2P", monospace';
    const hpText = `${Math.ceil(player.hp)}/${player.maxHp}`;
    ctx.textAlign = 'center';
    ctx.fillText(hpText, x + w / 2, y + h - 3);

    ctx.fillStyle = color;
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(name, x, y - 6);
  }

  drawCenterDivider() {
    const ctx = this.ctx;
    ctx.fillStyle = '#2a2a4a';
    ctx.fillRect(398, 0, 4, 40);

    ctx.fillStyle = '#1a1a3a';
    ctx.fillRect(395, 40, 10, 2);
  }

  drawControls() {
    const ctx = this.ctx;
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#aaa';
    ctx.font = '6px "Press Start 2P", monospace';

    ctx.textAlign = 'left';
    ctx.fillText('P1: WASD F G', 20, 390);

    ctx.textAlign = 'right';
    ctx.fillText('P2: ARROWS J K', 780, 390);

    ctx.globalAlpha = 1;
  }
}