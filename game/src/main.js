// Sunpetal Garden — game loop and wiring: canvas, garden state, input,
// sounds and the ?shot= screenshot scenes. No network, no storage writes
// the hosted page cannot do: the game runs from its own files alone.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createGarden } from './state.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import {
  isMuted,
  playCoinSound,
  playDaySound,
  playHarvestSound,
  playPlantSound,
  playWaterSound,
  toggleMute,
} from './audio.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const garden = createGarden();
let hoverBed = -1;

function render() {
  drawFrame(ctx, garden, hoverBed);
}

// Screenshot scenes: ?shot=cover|start|mid|harvest renders one fixed frame
// of the real game and stops, so a screenshot is a render of this code.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, garden);
  hoverBed = staged.hoverBed;
  render();
} else {
  attachInput(canvas, garden, {
    onHover: (bed) => {
      hoverBed = bed;
      render();
    },
    onPlant: () => {
      playPlantSound();
      render();
    },
    onWater: () => {
      playWaterSound();
      render();
    },
    onHarvest: () => {
      playHarvestSound();
      render();
    },
    onCoin: () => playCoinSound(),
    onDay: () => {
      playDaySound();
      render();
    },
    onMute: () => {
      toggleMute();
      garden.message = isMuted() ? 'Sound off (M to turn back on).' : 'Sound on.';
      render();
    },
    onRestart: () => {
      const fresh = createGarden();
      Object.assign(garden, fresh);
      hoverBed = -1;
      render();
    },
  });
  render();
}
