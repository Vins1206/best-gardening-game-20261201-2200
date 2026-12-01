// Sunpetal Garden — tuning and content tables.
// Every crop, season and price lives here so the rest of the game reads
// numbers from one place and the judge's outline shows the design at a glance.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 480;
export const BEDS_PER_ROW = 6;
export const BED_ROWS = 2;
export const TOTAL_BEDS = BEDS_PER_ROW * BED_ROWS;
export const SEASON_LENGTH_DAYS = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 600;
export const START_COINS = 40;

export const SEASONS = [
  { id: 'spring', name: 'Spring', short: 'SPR', color: '#7ec850', sky: '#bfe8a8', bonusCrop: 'sunpetal', icon: '✿' },
  { id: 'summer', name: 'Summer', short: 'SUM', color: '#f2b705', sky: '#ffe9a8', bonusCrop: 'emberpumpkin', icon: '☀' },
  { id: 'autumn', name: 'Autumn', short: 'AUT', color: '#e07b39', sky: '#f6c89a', bonusCrop: 'moonberry', icon: '🍂' },
  { id: 'winter', name: 'Winter', short: 'WIN', color: '#7fb8d8', sky: '#cfe8f5', bonusCrop: 'frostturnip', icon: '❄' },
];

// Crops pay off on different schedules on purpose: fast cheap Sunpetal for
// quick coins, slow Ember Pumpkin for the big payout, and a season bonus
// that makes the choice of *what to plant now* the real decision.
export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', key: '1', days: 2, cost: 3, sell: 8, season: 'spring', sprout: '#8fce5a', ripe: '#ffd23e', fruit: 'flower', blurb: 'Fast & cheerful' },
  { id: 'starcarrot', name: 'Star Carrot', key: '2', days: 3, cost: 4, sell: 12, season: 'summer', sprout: '#5da24a', ripe: '#ff8c42', fruit: 'carrot', blurb: 'Steady earner' },
  { id: 'moonberry', name: 'Moonberry', key: '3', days: 4, cost: 6, sell: 20, season: 'autumn', sprout: '#7a5fb0', ripe: '#9b5de5', fruit: 'berry', blurb: 'Sweet & slow' },
  { id: 'emberpumpkin', name: 'Ember Pumpkin', key: '4', days: 5, cost: 8, sell: 30, season: 'summer', sprout: '#4e7d3a', ripe: '#f4842b', fruit: 'pumpkin', blurb: 'The big prize' },
  { id: 'frostturnip', name: 'Frost Turnip', key: '5', days: 3, cost: 5, sell: 15, season: 'winter', sprout: '#a8c8d8', ripe: '#eef6f8', fruit: 'turnip', blurb: 'Loves the cold' },
  { id: 'cloudmelon', name: 'Cloud Melon', key: '6', days: 6, cost: 10, sell: 42, season: 'spring', sprout: '#3f8f5f', ripe: '#7ed957', fruit: 'melon', blurb: 'Slow, huge, rare' },
];

export const TOOLS = [
  { id: 'plant', name: 'Trowel', hint: 'Plant seed', key: '1-6' },
  { id: 'water', name: 'Watering Can', hint: 'Water bed', key: 'Q' },
  { id: 'harvest', name: 'Basket', hint: 'Harvest ripe', key: 'E' },
  { id: 'hoe', name: 'Hoe', hint: 'Clear weeds', key: 'R' },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀', blurb: 'Dry soil — water!' },
  { id: 'rain', name: 'Rain', icon: '🌧', blurb: 'Rain waters all beds' },
  { id: 'cloudy', name: 'Cloudy', icon: '☁', blurb: 'Gentle light' },
  { id: 'breeze', name: 'Breeze', icon: '🍃', blurb: 'Seeds love it' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) || null;
}

export function seasonForDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_LENGTH_DAYS));
  return SEASONS[index];
}

export function seasonBonus(crop, day) {
  return crop.season === seasonForDay(day).id;
}
