// Sunset Strikers — keyboard and mouse input.
// One clear job: turn raw DOM events into a small state object the loop reads.

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, inside: false, clicked: false, clickX: 0, clickY: 0 };
  let paused = false;
  let pausePressed = false;
  let restartPressed = false;
  let shootPressed = false;
  let passTarget = null;

  const onKeyDown = (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.key.toLowerCase());
    if (event.key === ' ') shootPressed = true;
    if (event.key.toLowerCase() === 'p') pausePressed = !pausePressed;
    if (event.key.toLowerCase() === 'r') restartPressed = true;
  };
  const onKeyUp = (event) => keys.delete(event.key.toLowerCase());

  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  const onMouseMove = (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  };
  const onMouseDown = (event) => {
    const p = toCanvas(event);
    mouse.clicked = true;
    mouse.clickX = p.x;
    mouse.clickY = p.y;
    passTarget = { x: p.x, y: p.y };
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  function moveVector() {
    let x = 0;
    let y = 0;
    if (keys.has('arrowleft') || keys.has('a')) x -= 1;
    if (keys.has('arrowright') || keys.has('d')) x += 1;
    if (keys.has('arrowup') || keys.has('w')) y -= 1;
    if (keys.has('arrowdown') || keys.has('s')) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.hypot(x, y);
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  return {
    get sprint() {
      return keys.has('shift');
    },
    moveVector,
    mouse,
    consumeShoot() {
      const was = shootPressed;
      shootPressed = false;
      return was;
    },
    consumePass() {
      const was = passTarget;
      passTarget = null;
      mouse.clicked = false;
      return was;
    },
    consumeRestart() {
      const was = restartPressed;
      restartPressed = false;
      return was;
    },
    get paused() {
      return paused;
    },
    togglePause() {
      if (pausePressed) {
        paused = !paused;
        pausePressed = false;
      }
      return paused;
    },
  };
}
