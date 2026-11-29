// Ember Fist Duel — keyboard state for both players, mouse for the menu.
// One job: turn raw key/mouse events into per-player held and pressed inputs.

const Input = {
  held: Object.create(null),
  pressed: Object.create(null),
  mouse: { x: 0, y: 0, clicked: false, down: false },

  // Key maps: logical action -> KeyboardEvent.code
  P1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    jab: 'KeyF', heavy: 'KeyG', special: 'KeyH',
  },
  P2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    jab: 'KeyK', heavy: 'KeyL', special: 'Semicolon',
  },
  UI: {
    start: 'Enter', rematch: 'KeyR', pause: 'KeyP', pauseAlt: 'Escape',
    back: 'Backspace',
  },

  attach(canvas) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.held[e.code]) this.pressed[e.code] = true;
      this.held[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.held[e.code] = false;
    });
    window.addEventListener('blur', () => {
      this.held = Object.create(null);
    });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * CFG.VIEW_W;
      this.mouse.y = ((e.clientY - r.top) / r.height) * CFG.VIEW_H;
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * CFG.VIEW_W;
      this.mouse.y = ((e.clientY - r.top) / r.height) * CFG.VIEW_H;
      this.mouse.down = true;
      this.mouse.clicked = true;
    });
    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });
  },

  // Held state for one player's logical action.
  down(player, action) {
    return !!this.held[this[player][action]];
  },

  // Edge-triggered press for one player's logical action (consumed each frame).
  hit(player, action) {
    return !!this.pressed[this[player][action]];
  },

  // UI keys: start / rematch / pause.
  uiHit(action) {
    if (action === 'pause') {
      return !!this.pressed[this.UI.pause] || !!this.pressed[this.UI.pauseAlt];
    }
    return !!this.pressed[this.UI[action]];
  },

  // Call at the end of every frame: pressed edges live for exactly one frame.
  endFrame() {
    this.pressed = Object.create(null);
    this.mouse.clicked = false;
  },
};
