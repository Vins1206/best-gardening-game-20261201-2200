// Sunpetal Garden — garden state: beds, planting, watering, harvest, days.
// Pure rules, no drawing and no input: the screenshot scenes and the live
// game both drive the garden through these functions.

import { CROPS, GOAL_COINS, TOTAL_BEDS, TOTAL_DAYS, WEATHERS, cropById, seasonBonus, seasonForDay } from './config.js';

export function makeEmptyBed() {
  return { crop: null, growth: 0, moisture: 0, weed: false, justWatered: 0 };
}

export function createGarden() {
  return {
    day: 1,
    coins: 40,
    earned: 0,
    harvest: {},
    seeds: { sunpetal: 5, starcarrot: 3, moonberry: 2, emberpumpkin: 1, frostturnip: 2, cloudmelon: 1 },
    beds: Array.from({ length: TOTAL_BEDS }, () => makeEmptyBed()),
    selectedCrop: 'sunpetal',
    tool: 'plant',
    weather: WEATHERS[0],
    message: 'Welcome to Sunpetal Garden! Plant a seed, water it, harvest it.',
    level: 1,
    xp: 0,
    over: false,
    won: false,
    harvestedTotal: 0,
    wateredTotal: 0,
  };
}

export function bedStage(bed) {
  if (!bed.crop) return -1;
  const crop = cropById(bed.crop);
  if (bed.growth >= crop.days) return 4;
  return Math.min(3, Math.floor((bed.growth / crop.days) * 4));
}

export function isRipe(bed) {
  return bed.crop !== null && bedStage(bed) === 4;
}

export function plantSeed(garden, index) {
  const bed = garden.beds[index];
  if (!bed || bed.crop || bed.weed) return false;
  const crop = cropById(garden.selectedCrop);
  if (!crop || (garden.seeds[crop.id] || 0) <= 0) {
    garden.message = `No ${crop ? crop.name : ''} seeds left — buy more with coins!`;
    return false;
  }
  garden.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.growth = 0;
  bed.moisture = 0;
  garden.message = `Planted ${crop.name} — water it so it grows!`;
  return true;
}

export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (!crop || garden.coins < crop.cost) return false;
  garden.coins -= crop.cost;
  garden.seeds[cropId] = (garden.seeds[cropId] || 0) + 1;
  garden.message = `Bought 1 ${crop.name} seed for ${crop.cost} coins.`;
  return true;
}

export function waterBed(garden, index) {
  const bed = garden.beds[index];
  if (!bed || !bed.crop) return false;
  bed.moisture = 2;
  bed.justWatered = 1;
  garden.wateredTotal += 1;
  garden.message = 'Splish! Watered — moist soil grows twice as fast.';
  return true;
}

export function harvestBed(garden, index) {
  const bed = garden.beds[index];
  if (!bed || !isRipe(bed)) return false;
  const crop = cropById(bed.crop);
  const bonus = seasonBonus(crop, garden.day) ? 1.5 : 1;
  const payout = Math.round(crop.sell * bonus);
  garden.coins += payout;
  garden.earned += payout;
  garden.harvest[crop.id] = (garden.harvest[crop.id] || 0) + 1;
  garden.harvestedTotal += 1;
  garden.xp += 10;
  garden.level = 1 + Math.floor(garden.xp / 50);
  garden.beds[index] = makeEmptyBed();
  garden.message = `Harvested ${crop.name} for ${payout} coins${bonus > 1 ? ' — season bonus!' : ''}`;
  return true;
}

export function clearWeed(garden, index) {
  const bed = garden.beds[index];
  if (!bed || !bed.weed) return false;
  bed.weed = false;
  garden.xp += 2;
  garden.message = 'Weed cleared — the bed can breathe again.';
  return true;
}

export function applyTool(garden, index) {
  if (garden.tool === 'water') return waterBed(garden, index);
  if (garden.tool === 'harvest') return harvestBed(garden, index);
  if (garden.tool === 'hoe') return clearWeed(garden, index);
  return plantSeed(garden, index);
}

// One day passes: growth ticks (moist soil grows a full day, dry soil a
// third), moisture dries, rain waters everything, weeds may sprout.
export function endDay(garden, rng) {
  if (garden.over) return;
  const rainy = garden.weather.id === 'rain';
  for (const bed of garden.beds) {
    bed.justWatered = 0;
    if (rainy && bed.crop) bed.moisture = 2;
    if (!bed.crop) continue;
    if (bed.weed) continue;
    const crop = cropById(bed.crop);
    let gain = bed.moisture > 0 ? 1 : 0.34;
    if (seasonBonus(crop, garden.day)) gain += 0.5;
    bed.growth = Math.min(crop.days, bed.growth + gain);
    if (bed.moisture > 0) bed.moisture -= 1;
  }
  garden.day += 1;
  if (garden.day > TOTAL_DAYS) {
    garden.over = true;
    garden.won = garden.earned >= GOAL_COINS;
    garden.message = garden.won
      ? `Harvest Festival! You earned ${GOAL_COINS}+ coins — the grove is yours!`
      : `Season over — you earned ${garden.earned} coins. Try again for ${GOAL_COINS}!`;
    return;
  }
  garden.weather = WEATHERS[Math.floor(rng() * WEATHERS.length)];
  if (garden.weather.id === 'rain') garden.message = 'Rain overnight — every bed is watered!';
  else garden.message = `Day ${garden.day} — ${seasonForDay(garden.day).name}. ${garden.weather.blurb}`;
}

export function mulberryRng(seed) {
  let value = seed >>> 0;
  return function rng() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
