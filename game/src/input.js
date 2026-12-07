// Pointer and keyboard input: converts DOM events into canvas coordinates in the fixed
// 960x540 design space, tracks the hover point, and queues clicks for the game loop.
import { FIELD } from './config.js';

export function createInput(canvas) {
  let hover = null;
  const clicks = [];
  let escapePressed = false;

  function toDesign(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => { hover = toDesign(event); });
  canvas.addEventListener('pointerdown', (event) => { clicks.push(toDesign(event)); });
  canvas.addEventListener('pointerleave', () => { hover = null; });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') escapePressed = true;
  });

  return {
    hover: () => hover,
    takeClicks: () => clicks.splice(0, clicks.length),
    takeEscape: () => { const was = escapePressed; escapePressed = false; return was; },
  };
}
