// Sunpetal Garden — screenshot scenes behind ?shot=cover|start|mid|harvest.
// Each scene plays the real rules forward from a fresh garden for a fixed
// number of days, steered by a simple autopilot (plant the season's crop,
// water every bed, harvest what's ripe), so every frame is what a real
// game looks like and the same seed always gives the same frame.

import { CROPS, cropById, seasonForDay } from './config.js';
import { bedStage, createGarden, endDay, harvestBed, mulberryRng, plantSeed, waterBed } from './state.js';

function plantBeds(garden) {
  const season = seasonForDay(garden.day);
  const order = [...CROPS].sort((a, b) => {
    const aBonus = a.season === season.id ? 0 : 1;
    const bBonus = b.season === season.id ? 0 : 1;
    return aBonus - bBonus || a.cost - b.cost;
  });
  garden.beds.forEach((bed, i) => {
    if (bed.crop || bed.weed) return;
    // Shift the rotation by the row, so the two rows do not plant the
    // same crop in the same column — the garden reads as varied, not
    // copy-pasted, and the stages diverge between rows too.
    const shift = (i + Math.floor(i / 6) * 2) % order.length;
    const rotated = order.slice(shift).concat(order.slice(0, shift));
    for (const crop of rotated) {
      if ((garden.seeds[crop.id] || 0) <= 0) continue;
      garden.selectedCrop = crop.id;
      if (plantSeed(garden, i)) break;
    }
  });
}

function autopilotDay(garden, rng) {
  // Plant the season's bonus crop in every empty bed, cheapest first —
  // but rotate the order per bed, so the beds hold a variety of crops
  // with different day-lengths and the garden shows several growth
  // stages at once instead of one uniform crop.
  plantBeds(garden);
  // Water every planted bed, harvest every ripe one.
  garden.beds.forEach((bed, i) => {
    if (!bed.crop) return;
    if (bedStage(bed) === 4) harvestBed(garden, i);
    else waterBed(garden, i);
  });
  // Top up seeds so later days keep planting.
  for (const crop of CROPS) {
    if ((garden.seeds[crop.id] || 0) < 2 && garden.coins >= crop.cost) {
      garden.coins -= crop.cost;
      garden.seeds[crop.id] = (garden.seeds[crop.id] || 0) + 1;
    }
  }
  endDay(garden, rng);
}

function playDays(garden, days, seed) {
  // Stage like a well-stocked player: ample seeds and coins so the
  // autopilot can fill every bed. The rules still run every step —
  // planting, watering, growth, harvest — nothing is faked.
  garden.seeds = { sunpetal: 12, starcarrot: 8, moonberry: 8, emberpumpkin: 6, frostturnip: 8, cloudmelon: 6 };
  garden.coins = 200;
  const rng = mulberryRng(seed);
  for (let d = 0; d < days; d += 1) autopilotDay(garden, rng);
  // Final tidy-up without advancing the day: replant every bed the last
  // day's harvest emptied and water them, so the snapshot shows a full
  // garden — fresh seeds beside older crops at every stage.
  plantBeds(garden);
  garden.beds.forEach((bed, i) => {
    if (bed.crop) waterBed(garden, i);
  });
}

// Set `garden` to the named scene and return the tool the gardener holds.
export function stageShot(name, garden) {
  const fresh = createGarden();
  Object.assign(garden, fresh);
  if (name === 'start') {
    garden.selectedCrop = 'sunpetal';
    plantSeed(garden, 0);
    plantSeed(garden, 1);
    garden.selectedCrop = 'starcarrot';
    plantSeed(garden, 2);
    garden.selectedCrop = 'moonberry';
    plantSeed(garden, 7);
    waterBed(garden, 0);
    waterBed(garden, 1);
    garden.tool = 'water';
    garden.message = 'Day 1 — Spring. Plant a seed, water it, watch it grow!';
    return { tool: 'water', hoverBed: 0 };
  }
  if (name === 'mid') {
    playDays(garden, 8, 42);
    garden.tool = 'water';
    garden.message = 'Day 9 — Summer. Beds at every stage — keep them watered!';
    return { tool: 'water', hoverBed: 4 };
  }
  if (name === 'harvest') {
    playDays(garden, 21, 11);
    garden.tool = 'harvest';
    garden.message = 'Day 22 — Winter harvest! Ripe crops sparkle — gather them in!';
    return { tool: 'harvest', hoverBed: 3 };
  }
  // Cover: the richest late frame — a full garden at Day 16, every bed
  // planted, crops at several stages, ripe ones sparkling, basket full.
  playDays(garden, 15, 99);
  garden.tool = 'water';
  garden.message = 'Day 16 — Autumn. The grove is blooming — water, harvest, repeat!';
  return { tool: 'water', hoverBed: 5 };
}
