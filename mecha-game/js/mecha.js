const PIXEL_SIZE = 3;

const palettes = {
  red: {
    H: '#E74C3C',
    Hd: '#C0392B',
    V: '#F1C40F',
    B: '#C0392B',
    S: '#E67E22',
    Sd: '#D35400',
    L: '#7F8C8D',
    Ld: '#6C7A7A',
    J: '#2C3E50',
    F: '#34495E',
    W: '#FFFFFF',
  },
  blue: {
    H: '#3498DB',
    Hd: '#2980B9',
    V: '#1ABC9C',
    B: '#2980B9',
    S: '#2ECC71',
    Sd: '#27AE60',
    L: '#7F8C8D',
    Ld: '#6C7A7A',
    J: '#2C3E50',
    F: '#34495E',
    W: '#FFFFFF',
  }
};

function buildSprite(palette) {
  const p = palette;
  const _ = null;

  function sprite(strs) {
    return strs.map(row => row.split('').map(ch => {
      if (ch === '.') return _;
      if (ch === 'H') return p.H;
      if (ch === 'h') return p.Hd;
      if (ch === 'V') return p.V;
      if (ch === 'B') return p.B;
      if (ch === 'S') return p.S;
      if (ch === 's') return p.Sd;
      if (ch === 'L') return p.L;
      if (ch === 'l') return p.Ld;
      if (ch === 'J') return p.J;
      if (ch === 'F') return p.F;
      if (ch === 'W') return p.W;
      return _;
    }));
  }

  return {
    idle: [
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '....SS....SS....',
        '....SS....SS....',
        '.....LLLLLL.....',
        '.....LLLLLL.....',
        '.....LJ..JL.....',
        '.....LL..LL.....',
        '.....FFFFFF.....',
        '......JJJJ......',
        '................',
        '................',
      ]),
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '....SS....SS....',
        '....SS....SS....',
        '.....LLLLLL.....',
        '.....LLLLLL.....',
        '.....LJ..JL.....',
        '.....LL..LL.....',
        '.....FFFFFF.....',
        '......JJJJ......',
        '.......JJ.......',
        '................',
      ]),
    ],
    walk: [
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '....SS....SS....',
        '....SS....SS....',
        '......LLLLLL....',
        '......LLLLLL....',
        '.....LJ..JL.....',
        '....LL..LL......',
        '....FFFFFF......',
        '.....JJ.........',
        '................',
        '................',
      ]),
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '....SS....SS....',
        '....SS....SS....',
        '....LLLLLL......',
        '....LLLLLL......',
        '.....LJ..JL.....',
        '......LL..LL....',
        '......FFFFFF....',
        '.........JJ.....',
        '................',
        '................',
      ]),
    ],
    attack: [
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '...SS......SS...',
        '...SS......SS...',
        '..SS.......LLL..',
        '..SS.......LLL..',
        '.....LJ..JL.....',
        '.....LL..LL.....',
        '.....FFFFFF.....',
        '......JJJJ......',
        '................',
        '................',
      ]),
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '..SS.......SS...',
        '.SS........SS...',
        'SS.........LLL..',
        '............LLL..',
        '.....LJ..JL.....',
        '.....LL..LL.....',
        '.....FFFFFF.....',
        '......JJJJ......',
        '................',
        '................',
      ]),
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '..SS.......SS...',
        '.SS........SS...',
        'SS....W....LLL..',
        '...........LLL..',
        '.....LJ..JL.....',
        '.....LL..LL.....',
        '.....FFFFFF.....',
        '......JJJJ......',
        '................',
        '................',
      ]),
    ],
    defend: [
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '....SSBBBBSS....',
        '....SS....SS....',
        '....SS....SS....',
        '.....LLLLLL.....',
        '.....LLLLLL.....',
        '.....LJ..JL.....',
        '.....LL..LL.....',
        '.....FFFFFF.....',
        '......JJJJ......',
        '................',
        '................',
      ]),
    ],
    hit: [
      sprite([
        '................',
        '......HHHH......',
        '.....HHVVHH.....',
        '.....hhhhhh.....',
        '......BBBB......',
        '.....BBBBBB.....',
        '....SS....SS....',
        '....SS....SS....',
        '.....LLLLLL.....',
        '.....LLLLLL.....',
        '.....LJ..JL.....',
        '......LL..LL....',
        '......FFFFFF....',
        '.......JJJ......',
        '................',
        '................',
      ]),
    ],
  };
}

const mechaSprites = {
  red: buildSprite(palettes.red),
  blue: buildSprite(palettes.blue),
};

class Mecha {
  constructor(x, y, palette, facing, controls, name) {
    this.x = x;
    this.y = y;
    this.width = 16 * PIXEL_SIZE;
    this.height = 16 * PIXEL_SIZE;
    this.speed = 3;
    this.maxHp = 100;
    this.hp = 100;
    this.facing = facing;
    this.palette = palette;
    this.controls = controls;
    this.name = name;
    this.sprites = mechaSprites[palette];

    this.state = 'idle';
    this.prevState = 'idle';
    this.animFrame = 0;
    this.animTimer = 0;
    this.animSpeed = 10;

    this.attackCooldown = 0;
    this.attackRange = 50;
    this.damage = 15;
    this.defenseReduction = 0.7;
    this.isDefending = false;
    this.attackHitRegistered = false;
    this.hitStunTimer = 0;
    this.vx = 0;
    this.groundY = y;

    this.hitFlashTimer = 0;
    this.attackActive = false;
    this.attackDuration = 0;
  }

  getCurrentSprite() {
    const frames = this.sprites[this.state] || this.sprites.idle;
    return frames[Math.min(this.animFrame, frames.length - 1)];
  }

  update(input, opponent) {
    if (this.hp <= 0) {
      this.state = 'hit';
      return;
    }

    if (this.hitStunTimer > 0) {
      this.hitStunTimer--;
      return;
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown--;
    }

    if (this.attackDuration > 0) {
      this.attackDuration--;
      if (this.attackDuration === 0) {
        this.attackActive = false;
      }
    }

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer--;
    }

    const { left, right, jump, attack, defend } = this.controls;
    this.vx = 0;
    this.isDefending = false;

    if (input.isDown(attack) && this.attackCooldown === 0 && !this.attackActive) {
      this.state = 'attack';
      this.animFrame = 0;
      this.animTimer = 0;
      this.attackCooldown = 30;
      this.attackActive = true;
      this.attackDuration = 15;
      this.attackHitRegistered = false;
    } else if (input.isDown(defend) && !this.attackActive) {
      this.state = 'defend';
      this.isDefending = true;
    } else if (input.isDown(left)) {
      this.vx = -this.speed;
      this.facing = -1;
      if (this.state !== 'attack') this.state = 'walk';
    } else if (input.isDown(right)) {
      this.vx = this.speed;
      this.facing = 1;
      if (this.state !== 'attack') this.state = 'walk';
    } else {
      if (this.state !== 'attack' && this.state !== 'hit') {
        this.state = 'idle';
      }
    }

    if (this.state === 'attack' && this.attackDuration > 0) {
      this.vx = 0;
    }

    this.x += this.vx;
    this.x = Math.max(20, Math.min(780 - this.width, this.x));

    if (this.state !== 'attack' && this.state !== 'hit') {
      this.y = this.groundY;
    }

    this.animTimer++;
    const animSpeeds = {
      idle: 20,
      walk: 8,
      attack: 5,
      defend: 30,
      hit: 30,
    };
    const speed = animSpeeds[this.state] || 10;
    if (this.animTimer >= speed) {
      this.animTimer = 0;
      const maxFrames = this.sprites[this.state] ? this.sprites[this.state].length : 1;
      this.animFrame = (this.animFrame + 1) % maxFrames;
    }

    if (this.attackActive && !this.attackHitRegistered) {
      this.checkAttackHit(opponent);
    }
  }

  checkAttackHit(opponent) {
    const attackBox = this.getAttackBox();
    const opponentBox = opponent.getHitBox();

    if (
      attackBox.x < opponentBox.x + opponentBox.w &&
      attackBox.x + attackBox.w > opponentBox.x &&
      attackBox.y < opponentBox.y + opponentBox.h &&
      attackBox.y + attackBox.h > opponentBox.y
    ) {
      this.attackHitRegistered = true;
      let dmg = this.damage;
      if (opponent.isDefending) {
        dmg = Math.floor(dmg * (1 - this.defenseReduction));
      }
      opponent.takeDamage(dmg);
    }
  }

  getAttackBox() {
    const range = this.attackRange;
    return {
      x: this.facing === 1 ? this.x + this.width : this.x - range,
      y: this.y + 10,
      w: range,
      h: this.height - 20,
    };
  }

  getHitBox() {
    return {
      x: this.x + 6,
      y: this.y + 4,
      w: this.width - 12,
      h: this.height - 8,
    };
  }

  takeDamage(dmg) {
    this.hp = Math.max(0, this.hp - dmg);
    this.hitFlashTimer = 10;
    if (this.hp > 0) {
      this.state = 'hit';
      this.animFrame = 0;
      this.hitStunTimer = 15;
    }
  }

  draw(ctx) {
    if (this.hitFlashTimer > 0 && Math.floor(this.hitFlashTimer / 3) % 2 === 0) {
      ctx.globalAlpha = 0.6;
    }

    const sprite = this.getCurrentSprite();
    if (!sprite) return;

    ctx.save();

    const drawX = this.facing === 1 ? this.x : this.x + this.width;
    const scaleX = this.facing === 1 ? 1 : -1;

    ctx.translate(drawX, this.y);
    ctx.scale(scaleX, 1);

    for (let row = 0; row < sprite.length; row++) {
      for (let col = 0; col < sprite[row].length; col++) {
        const color = sprite[row][col];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(col * PIXEL_SIZE, row * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
        }
      }
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }
}