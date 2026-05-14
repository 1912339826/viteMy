class BackgroundRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    this.buildings = [];
    this.clouds = [];
    this.init();
  }

  init() {
    for (let i = 0; i < 50; i++) {
      this.stars.push({
        x: Math.random() * 800,
        y: Math.random() * 150,
        size: Math.random() < 0.3 ? 2 : 1,
        brightness: 0.5 + Math.random() * 0.5,
        twinkleSpeed: 0.02 + Math.random() * 0.03,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }

    const buildingColors = ['#1a1a2e', '#16213e', '#0f3460', '#1a1a3e', '#15152e'];
    for (let i = 0; i < 6; i++) {
      const bw = 40 + Math.random() * 60;
      const bh = 60 + Math.random() * 80;
      this.buildings.push({
        x: 40 + i * 130,
        y: 240 - bh,
        w: bw,
        h: bh,
        color: buildingColors[i % buildingColors.length],
        windows: Math.floor(Math.random() * 3) + 2,
      });
    }

    this.clouds = [
      { x: 100, y: 40, w: 80, h: 12, speed: 0.15 },
      { x: 400, y: 60, w: 60, h: 10, speed: 0.1 },
      { x: 650, y: 30, w: 90, h: 14, speed: 0.12 },
    ];
  }

  draw(time) {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, 240);
    gradient.addColorStop(0, '#0a0a2e');
    gradient.addColorStop(0.5, '#1a1a3e');
    gradient.addColorStop(1, '#2a1a3e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 240);

    this.drawStars(ctx, time);
    this.drawClouds(ctx, time);
    this.drawBuildings(ctx);
    this.drawGround(ctx);
  }

  drawStars(ctx, time) {
    for (const star of this.stars) {
      const alpha = star.brightness * (0.5 + 0.5 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
  }

  drawClouds(ctx, time) {
    ctx.fillStyle = 'rgba(200, 200, 230, 0.08)';
    for (const cloud of this.clouds) {
      const cx = (cloud.x + time * cloud.speed * 0.01) % 900 - 100;
      this.drawPixelCloud(ctx, cx, cloud.y, cloud.w, cloud.h);
    }
  }

  drawPixelCloud(ctx, x, y, w, h) {
    for (let i = 0; i < w; i += 4) {
      for (let j = 0; j < h; j += 4) {
        const dx = Math.abs(i - w / 2) / (w / 2);
        const dy = Math.abs(j - h / 2) / (h / 2);
        if (dx + dy < 1.2) {
          ctx.fillRect(x + i, y + j, 4, 4);
        }
      }
    }
  }

  drawBuildings(ctx) {
    for (const b of this.buildings) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      for (let i = 0; i < b.windows; i++) {
        for (let j = 0; j < Math.floor(b.h / 20); j++) {
          ctx.fillRect(b.x + 6 + i * (b.w / b.windows), b.y + 8 + j * 20, 5, 7);
        }
      }
    }
  }

  drawGround(ctx) {
    const groundY = 240;

    const groundGrad = ctx.createLinearGradient(0, groundY, 0, 400);
    groundGrad.addColorStop(0, '#2d5a27');
    groundGrad.addColorStop(0.3, '#3a6b30');
    groundGrad.addColorStop(0.6, '#4a3a1a');
    groundGrad.addColorStop(1, '#3a2a10');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, 800, 160);

    ctx.fillStyle = '#1a3a14';
    for (let x = 0; x < 800; x += 16) {
      ctx.fillRect(x, groundY, 8, 2);
    }

    ctx.fillStyle = '#3a2a10';
    ctx.fillRect(0, groundY + 8, 800, 3);
    ctx.fillRect(0, groundY + 24, 800, 2);

    ctx.fillStyle = '#1a2a0e';
    for (let x = 0; x < 800; x += 32) {
      for (let y = groundY + 40; y < 400; y += 24) {
        ctx.fillRect(x, y, 8, 8);
      }
    }

    ctx.fillStyle = '#4a3a1a';
    for (let x = 0; x < 800; x += 24) {
      for (let y = groundY + 100; y < 400; y += 16) {
        if ((x + y) % 48 === 0) {
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }
  }
}