// Sunpetal Garden — keyboard + mouse input. Clicks land on beds or on the
// End Day button; keys switch tools and seeds, buy seeds, and end the day.

import { CROPS } from './config.js';
import { LAYOUT, bedAtPoint } from './render.js';
import { applyTool, buySeed, endDay, mulberryRng } from './state.js';

export function attachInput(canvas, garden, hooks) {
  const rng = mulberryRng(20261201);
  let hoverBed = -1;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 480,
    };
  }

  function clickBed(index) {
    if (garden.over) return;
    const before = garden.coins;
    const ok = applyTool(garden, index);
    if (ok) {
      if (garden.tool === 'plant') hooks.onPlant();
      else if (garden.tool === 'water') hooks.onWater();
      else if (garden.tool === 'harvest') {
        hooks.onHarvest();
        if (garden.coins > before) hooks.onCoin();
      }
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event);
    hoverBed = bedAtPoint(p.x, p.y);
    hooks.onHover(hoverBed);
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(event);
    // Seed panel: pick a seed (and switch to the trowel).
    if (p.x >= LAYOUT.left && p.x <= LAYOUT.left + LAYOUT.leftWidth && p.y >= 66 && p.y <= 438) {
      const row = Math.floor((p.y - 114) / 50);
      if (row >= 0 && row < CROPS.length) {
        garden.selectedCrop = CROPS[row].id;
        garden.tool = 'plant';
        garden.message = `${CROPS[row].name} selected — click a bed to plant it.`;
        return;
      }
    }
    // Tool panel rows (drawn at y = 66 + 34 + i*34).
    if (p.x >= LAYOUT.rightX && p.x <= LAYOUT.rightX + LAYOUT.rightWidth && p.y >= 100 && p.y <= 236) {
      const row = Math.floor((p.y - 100) / 34);
      if (row >= 0 && row < 4) {
        garden.tool = ['plant', 'water', 'harvest', 'hoe'][row];
        garden.message = `${['Trowel', 'Watering Can', 'Basket', 'Hoe'][row]} in hand.`;
        return;
      }
    }
    // End Day button (drawn at y = 66 + 296 = 362, height 34).
    if (p.x >= LAYOUT.rightX + 8 && p.x <= LAYOUT.rightX + LAYOUT.rightWidth - 8 && p.y >= 362 && p.y <= 396) {
      endDay(garden, rng);
      hooks.onDay();
      return;
    }
    const bed = bedAtPoint(p.x, p.y);
    if (bed >= 0) clickBed(bed);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'n' || event.key === 'N') {
      if (garden.over) hooks.onRestart();
      return;
    }
    if (garden.over) return;
    const crop = CROPS.find((c) => c.key === event.key);
    if (crop) {
      garden.selectedCrop = crop.id;
      garden.tool = 'plant';
      garden.message = `${crop.name} selected — click a bed to plant it.`;
      return;
    }
    if (event.key === 'q' || event.key === 'Q') garden.tool = 'water';
    else if (event.key === 'e' || event.key === 'E') garden.tool = 'harvest';
    else if (event.key === 'r' || event.key === 'R') garden.tool = 'hoe';
    else if (event.key === 'b' || event.key === 'B') buySeed(garden, garden.selectedCrop);
    else if (event.key === 'm' || event.key === 'M') hooks.onMute();
    else if (event.key === ' ') {
      event.preventDefault();
      endDay(garden, rng);
      hooks.onDay();
    }
  });
}
