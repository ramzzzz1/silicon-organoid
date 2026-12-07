// The Silicon Organoid — fixed design resolution and palette.
// One design size (960x540) scaled by CSS keeps every hotspot coordinate simple and the
// screenshots identical on any desktop window.
export const FIELD = { width: 960, height: 540 };

/** The playfield above the dialogue bar and the inventory strip. */
export const SCENE = { width: 960, height: 392 };
export const DIALOGUE_Y = 392;
export const DIALOGUE_H = 64;
export const INVENTORY_Y = 456;
export const INVENTORY_H = 84;

/** Fixed simulation step for the idle animations, in seconds. */
export const STEP = 1 / 60;

export const SAVE_KEY = 'silicon-organoid-save-v1';

// Palette: deep maroon flesh against electric cyan nerve-light, brass machinery, bone text.
// Chosen so a screenshot reads instantly against a field of pastel cottage scenes.
export const INK = {
  fleshDark: '#2a0a12',
  flesh: '#4a1220',
  fleshLight: '#6d1f31',
  vein: '#8e2f45',
  brass: '#c9963c',
  brassDark: '#7d5a1e',
  steel: '#b9c4cc',
  steelDark: '#5d6a72',
  cyan: '#3ee6ff',
  cyanDim: '#1b7f96',
  acid: '#7dffb0',
  bone: '#f2e9dc',
  shadow: '#12040a',
};
