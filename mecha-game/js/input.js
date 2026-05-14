class InputManager {
  constructor() {
    this.keys = new Map();
    this.justPressed = new Map();
    this.setup();
  }

  setup() {
    window.addEventListener('keydown', (e) => {
      if (!this.keys.get(e.code)) {
        this.justPressed.set(e.code, true);
      }
      this.keys.set(e.code, true);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.set(e.code, false);
    });
  }

  isDown(code) {
    return this.keys.get(code) === true;
  }

  wasJustPressed(code) {
    if (this.justPressed.get(code)) {
      this.justPressed.set(code, false);
      return true;
    }
    return false;
  }

  clearJustPressed() {
    this.justPressed.clear();
  }
}