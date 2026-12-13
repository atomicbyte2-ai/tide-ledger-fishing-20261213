// Keyboard and mouse, translated to the game's input shape: { held } for
// charge / strike / reel, plus named actions for bait, ledger, shop, pause
// and shop purchases. Mouse clicks on shop rows buy through the same actions.

export function createInput(canvas, getState, onAction, onClick) {
  const input = { held: false };
  const keysDown = new Set();

  function refreshHeld() {
    input.held = keysDown.has(' ') || keysDown.has('mouse');
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === ' ' || key.startsWith('arrow')) event.preventDefault();
    if (event.repeat) return;
    keysDown.add(key === ' ' ? ' ' : key);
    refreshHeld();
    const state = getState();
    if (key === 'escape') onAction(state.overlay ? 'close' : 'pause');
    else if (key === 'b') onAction('ledger');
    else if (key === 's' && state.overlay !== 'shop') onAction('shop');
    else if (key === 's' && state.overlay === 'shop') onAction('close');
    else if (state.overlay === 'shop') {
      if (key === 'q') onAction('buyBait:worm');
      else if (key === 'w') onAction('buyBait:shrimp');
      else if (key === 'e') onAction('buyBait:paste');
      else if (['1', '2', '3', '4', '5', '6'].includes(key)) {
        onAction(`buyGear:${['rod', 'line', 'reel', 'lantern', 'drag', 'sinker'][Number(key) - 1]}`);
      }
    } else if (key === '1') onAction('bait:worm');
    else if (key === '2') onAction('bait:shrimp');
    else if (key === '3') onAction('bait:paste');
  });

  window.addEventListener('keyup', (event) => {
    keysDown.delete(event.key.toLowerCase());
    refreshHeld();
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 1280,
      y: (event.clientY - rect.top) / rect.height * 800,
    };
  }

  canvas.addEventListener('mousedown', (event) => {
    keysDown.add('mouse');
    refreshHeld();
    onClick(canvasPoint(event));
  });
  window.addEventListener('mouseup', () => {
    keysDown.delete('mouse');
    refreshHeld();
  });
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    keysDown.add('mouse');
    refreshHeld();
    onClick(canvasPoint(event.touches[0]));
  }, { passive: false });
  canvas.addEventListener('touchend', (event) => {
    event.preventDefault();
    keysDown.delete('mouse');
    refreshHeld();
  }, { passive: false });

  return input;
}
