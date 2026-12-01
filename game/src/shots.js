// Sunpetal Garden — screenshot scenes behind ?shot=cover|start|mid|harvest.
// Each scene plays the real rules forward from a fresh garden for a fixed
// number of days, steered by a simple autopilot (plant the season's crop,
// water every bed, harvest what's ripe), so every frame is what a real
// game looks like and the same seed always gives the same frame.

import { CROPS, cropById, seasonForDay } from './config.js';
import { bedStage, createGarden, endDay, harvestBed, mulberryRng, plantSeed, waterBed } from './state.js';

function autopilotDay(garden, rng) {
  // Plant the season's bonus crop in every empty bed, cheapest first.
  const season = seasonForDay(garden.day);
  const order = [...CROPS].sort((a, b) => {
    const aBonus = a.season === season.id ? 0 : 1;
    const bBonus = b.season === season.id ? 0 : 1;
    return aBonus - bBonus || a.cost - b.cost;
  });
  garden.beds.forEach((bed, i) => {
    if (bed.crop || bed.weed) return;
    for (const crop of order) {
      if ((garden.seeds[crop.id] || 0) <= 0) continue;
      if (garden.coins < 0) break;
      garden.selectedCrop = crop.id;
      if (plantSeed(garden, i)) break;
    }
  });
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
  const rng = mulberryRng(seed);
  for (let d = 0; d < days; d += 1) autopilotDay(garden, rng);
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
    playDays(garden, 15, 7);
    garden.tool = 'harvest';
    garden.message = 'Day 16 — Autumn harvest! Ripe crops sparkle — gather them in!';
    return { tool: 'harvest', hoverBed: 3 };
  }
  // Cover: a rich late garden — mixed stages, ripe crops, full basket.
  playDays(garden, 11, 99);
  garden.tool = 'water';
  garden.message = 'Day 12 — Summer. The grove is blooming — water, harvest, repeat!';
  return { tool: 'water', hoverBed: 5 };
}
