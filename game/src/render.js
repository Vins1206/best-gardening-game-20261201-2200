// Sunpetal Garden — all canvas drawing: beds, crops at every growth stage,
// the gardener with her watering can, the seed and harvest inventory, and
// the season calendar. No images are loaded; every plant is drawn in code.

import { CROPS, GOAL_COINS, SEASONS, TOOLS, cropById, seasonBonus, seasonForDay } from './config.js';
import { bedStage, isRipe } from './state.js';

export const LAYOUT = {
  top: 54,
  left: 8,
  leftWidth: 188,
  gardenX: 204,
  gardenWidth: 872,
  rightX: 1084,
  rightWidth: 188,
  bottom: 448,
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || '600'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// One crop, drawn at (x, y) as its centre, at growth stage 0..4.
// Stage 0 seed dots, 1 sprout, 2 bush, 3 flowering, 4 ripe fruit.
export function drawCrop(ctx, crop, stage, x, y, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (stage === 0) {
    ctx.fillStyle = '#8a6d3b';
    for (const [dx, dy] of [[-6, 2], [5, -2], [0, 5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = '#3f7d2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(0, -4, -8, -10);
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(0, -4, 8, -10);
    ctx.stroke();
    ctx.fillStyle = crop.sprout;
    ctx.beginPath();
    ctx.ellipse(-9, -11, 7, 4, -0.6, 0, Math.PI * 2);
    ctx.ellipse(9, -11, 7, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stem + leaves for stages 2-4.
    ctx.strokeStyle = '#3f7d2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(2, -8, 0, -22);
    ctx.stroke();
    ctx.fillStyle = '#4e8f3a';
    ctx.beginPath();
    ctx.ellipse(-10, -6, 11, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(11, -2, 11, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 2) {
      ctx.fillStyle = crop.sprout;
      ctx.beginPath();
      ctx.arc(-4, -20, 7, 0, Math.PI * 2);
      ctx.arc(6, -24, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 3) {
      ctx.fillStyle = crop.ripe;
      for (const [dx, dy] of [[-8, -24], [7, -28], [0, -16]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff8d0';
        ctx.beginPath();
        ctx.arc(dx, dy, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.ripe;
      }
    } else {
      drawRipeFruit(ctx, crop, 0, -20);
    }
  }
  ctx.restore();
}

function drawRipeFruit(ctx, crop, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = crop.ripe;
  if (crop.fruit === 'flower') {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.fruit === 'berry') {
    for (const [dx, dy] of [[-8, 2], [8, 2], [0, -6], [-3, 8], [5, 8]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dx - 1, dy - 1, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.ripe;
    }
  } else if (crop.fruit === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(0, 4, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a17';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.quadraticCurveTo(-8, 4, -6, 14);
    ctx.moveTo(6, -6);
    ctx.quadraticCurveTo(8, 4, 6, 14);
    ctx.stroke();
    ctx.strokeStyle = '#3f7d2e';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(2, -14, 7, -15);
    ctx.stroke();
  } else if (crop.fruit === 'carrot') {
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    ctx.lineTo(7, -4);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3f7d2e';
    ctx.lineWidth = 3;
    for (const dx of [-5, 0, 5]) {
      ctx.beginPath();
      ctx.moveTo(dx, -4);
      ctx.lineTo(dx - 2, -14);
      ctx.stroke();
    }
  } else if (crop.fruit === 'turnip') {
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.arc(0, 4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7fb8d8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 4, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5da24a';
    ctx.beginPath();
    ctx.ellipse(-4, -10, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(5, -10, 6, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 4, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f7d4f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.quadraticCurveTo(0, 2, 12, -2);
    ctx.stroke();
  }
  // Ripe sparkle so a ready bed reads at a glance.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-14, -12, 2, 0, Math.PI * 2);
  ctx.arc(13, -14, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The gardener, standing at a bed, watering can in hand.
export function drawGardener(ctx, x, y, watering) {
  ctx.save();
  ctx.translate(x, y);
  // Legs + dress.
  ctx.fillStyle = '#5b4a8a';
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(5, -18);
  ctx.lineTo(-5, -18);
  ctx.closePath();
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -26, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.ellipse(0, -30, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07b39';
  ctx.fillRect(-14, -33, 28, 3);
  // Arm + watering can held out in front.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(4, -20);
  ctx.lineTo(16, -12);
  ctx.stroke();
  drawWateringCan(ctx, 24, -10, 0.9);
  if (watering) {
    ctx.fillStyle = '#7ec8f2';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(38 + i * 3, 2 + (i % 2) * 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawWateringCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale || 1, scale || 1);
  ctx.fillStyle = '#3f8fbf';
  roundRect(ctx, -12, -8, 22, 15, 4);
  ctx.fill();
  ctx.strokeStyle = '#2f6f9f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(20, -10);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f2';
  ctx.beginPath();
  ctx.arc(21, -11, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6f9f';
  ctx.beginPath();
  ctx.arc(-12, 0, 6, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(-2, -3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function bedRect(index) {
  const col = index % 6;
  const row = Math.floor(index / 6);
  const w = (LAYOUT.gardenWidth - 10) / 6;
  const h = 176;
  return {
    x: LAYOUT.gardenX + 5 + col * w,
    y: LAYOUT.top + 12 + row * (h + 10),
    w: w - 8,
    h,
  };
}

export function bedAtPoint(px, py) {
  for (let i = 0; i < 12; i += 1) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

export function drawGarden(ctx, garden, hoverBed) {
  const season = seasonForDay(garden.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(LAYOUT.gardenX, LAYOUT.top, LAYOUT.gardenWidth, 386);
  // Grass fringe.
  ctx.fillStyle = '#6fae4e';
  ctx.fillRect(LAYOUT.gardenX, LAYOUT.top, LAYOUT.gardenWidth, 8);
  for (let i = 0; i < 12; i += 1) {
    const r = bedRect(i);
    const bed = garden.beds[i];
    const ripe = isRipe(bed);
    ctx.fillStyle = ripe ? '#fff3c4' : '#fdf6e3';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = ripe ? '#f2b705' : '#d8c49a';
    ctx.lineWidth = ripe ? 3 : 1.5;
    ctx.stroke();
    // Soil mound.
    ctx.fillStyle = bed.moisture > 0 ? '#5d4126' : '#8a6d3b';
    roundRect(ctx, r.x + 8, r.y + 52, r.w - 16, 66, 8);
    ctx.fill();
    ctx.fillStyle = bed.moisture > 0 ? '#7a5a34' : '#a08050';
    for (let k = 0; k < 4; k += 1) {
      ctx.fillRect(r.x + 16 + k * 28, r.y + 58, 18, 3);
    }
    // Crop or empty-bed hint.
    if (bed.crop) {
      const crop = cropById(bed.crop);
      drawCrop(ctx, crop, bedStage(bed), r.x + r.w / 2, r.y + 108, 1.35);
      text(ctx, crop.name, r.x + r.w / 2, r.y + 18, 13, '#4a3520', 'center', '700');
      // Growth bar.
      const frac = Math.min(1, bed.growth / crop.days);
      ctx.fillStyle = '#e8ddc0';
      roundRect(ctx, r.x + 14, r.y + 30, r.w - 28, 8, 4);
      ctx.fill();
      ctx.fillStyle = ripe ? '#f2b705' : '#7ec850';
      roundRect(ctx, r.x + 14, r.y + 30, (r.w - 28) * frac, 8, 4);
      ctx.fill();
      text(ctx, ripe ? 'RIPE! Harvest!' : `Day ${Math.floor(bed.growth) + 1}/${crop.days}`, r.x + r.w / 2, r.y + 46, 10, ripe ? '#a06a00' : '#6b5a3e', 'center');
      if (bed.moisture > 0) text(ctx, '💧 moist', r.x + r.w / 2, r.y + 132, 11, '#2f6f9f', 'center');
      else if (!ripe) text(ctx, 'dry — water me', r.x + r.w / 2, r.y + 132, 11, '#a08050', 'center');
    } else if (bed.weed) {
      text(ctx, '🌿 WEED', r.x + r.w / 2, r.y + 18, 13, '#4e7d3a', 'center', '700');
      text(ctx, 'Hoe it out!', r.x + r.w / 2, r.y + 88, 11, '#4e7d3a', 'center');
    } else {
      text(ctx, 'empty bed', r.x + r.w / 2, r.y + 18, 12, '#a08a68', 'center');
      text(ctx, 'click to plant', r.x + r.w / 2, r.y + 88, 11, '#a08a68', 'center');
    }
    if (i === hoverBed) {
      ctx.strokeStyle = '#3f8fbf';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
      ctx.stroke();
    }
  }
  // Gardener stands at the hovered bed (or the first planted one).
  const anchor = hoverBed >= 0 ? hoverBed : garden.beds.findIndex((b) => b.crop);
  const target = anchor >= 0 ? anchor : 0;
  const r = bedRect(target);
  drawGardener(ctx, r.x + r.w - 18, r.y + r.h - 6, garden.tool === 'water' && garden.beds[target].crop);
}

function drawTopBar(ctx, garden) {
  ctx.fillStyle = '#3e6b34';
  ctx.fillRect(0, 0, 1280, LAYOUT.top);
  text(ctx, '🌻 SUNPETAL GARDEN', 14, 20, 20, '#fff8d0', 'left', '800');
  text(ctx, 'Grow the Grove — 28 days to the Harvest Festival', 14, 40, 11, '#cfe8a8', 'left');
  // Season calendar: four season chips + day dots, current season lit.
  const season = seasonForDay(garden.day);
  let cx = 430;
  text(ctx, 'SEASON CALENDAR', cx, 12, 10, '#cfe8a8', 'left', '700');
  SEASONS.forEach((s, i) => {
    const active = s.id === season.id;
    const x = cx + i * 92;
    ctx.fillStyle = active ? s.color : 'rgba(255,255,255,0.18)';
    roundRect(ctx, x, 20, 84, 26, 8);
    ctx.fill();
    text(ctx, `${s.icon} ${s.short}`, x + 42, 33, 12, active ? '#20301a' : '#e8f2d8', 'center', '700');
  });
  text(ctx, `Day ${garden.day} / 28  •  ${season.name}  •  ${garden.weather.icon} ${garden.weather.name}`, 430, 48, 11, '#fff8d0', 'left');
  // Coins + goal.
  text(ctx, `🪙 ${garden.coins} coins`, 1080, 20, 17, '#ffd23e', 'left', '800');
  const goalFrac = Math.min(1, garden.earned / GOAL_COINS);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 1080, 32, 180, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  roundRect(ctx, 1080, 32, 180 * goalFrac, 10, 5);
  ctx.fill();
  text(ctx, `Goal ${garden.earned}/${GOAL_COINS}  •  Lv ${garden.level}`, 1080, 48, 10, '#fff8d0', 'left');
}

function drawSeedPanel(ctx, garden) {
  const x = LAYOUT.left;
  const y = LAYOUT.top + 12;
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, x, y, LAYOUT.leftWidth, 372, 10);
  ctx.fill();
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, '🌱 SEED INVENTORY', x + 12, y + 16, 12, '#4a3520', 'left', '800');
  text(ctx, 'Click a seed, then a bed', x + 12, y + 32, 10, '#8a7a5a', 'left');
  CROPS.forEach((crop, i) => {
    const rowY = y + 48 + i * 50;
    const selected = garden.selectedCrop === crop.id;
    const owned = garden.seeds[crop.id] || 0;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    roundRect(ctx, x + 8, rowY, LAYOUT.leftWidth - 16, 44, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#f2b705';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawCrop(ctx, crop, 4, x + 30, rowY + 24, 0.55);
    text(ctx, `${crop.key}. ${crop.name}`, x + 52, rowY + 12, 11, '#4a3520', 'left', '700');
    text(ctx, `${crop.days}d • ${crop.cost}c → ${crop.sell}c${seasonBonus(crop, garden.day) ? ' ★ season!' : ''}`, x + 52, rowY + 28, 10, '#8a7a5a', 'left');
    text(ctx, `×${owned}`, x + LAYOUT.leftWidth - 14, rowY + 12, 12, owned > 0 ? '#3f7d2e' : '#c0392b', 'right', '800');
  });
  text(ctx, 'Buy: click seed, press B', x + 12, y + 356, 10, '#8a7a5a', 'left');
}

function drawToolPanel(ctx, garden) {
  const x = LAYOUT.rightX;
  const y = LAYOUT.top + 12;
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, x, y, LAYOUT.rightWidth, 372, 10);
  ctx.fill();
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, '🧰 TOOLS', x + 12, y + 16, 12, '#4a3520', 'left', '800');
  // Watering can in hand: the big, highlighted tool slot.
  TOOLS.forEach((tool, i) => {
    const rowY = y + 34 + i * 34;
    const active = garden.tool === tool.id;
    ctx.fillStyle = active ? '#d8ecff' : '#ffffff';
    roundRect(ctx, x + 8, rowY, LAYOUT.rightWidth - 16, 28, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#3f8fbf';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (tool.id === 'water') drawWateringCan(ctx, x + 26, rowY + 14, 0.75);
    else text(ctx, tool.id === 'plant' ? '🌱' : tool.id === 'harvest' ? '🧺' : '🪓', x + 26, rowY + 14, 14, '#4a3520', 'center');
    text(ctx, tool.name, x + 44, rowY + 10, 11, '#4a3520', 'left', '700');
    text(ctx, active ? 'IN HAND ✓' : `${tool.hint} (${tool.key})`, x + 44, rowY + 21, 9, active ? '#2f6f9f' : '#8a7a5a', 'left');
  });
  // Harvest inventory.
  const hy = y + 178;
  text(ctx, '🧺 HARVEST', x + 12, hy, 12, '#4a3520', 'left', '800');
  const entries = CROPS.filter((c) => (garden.harvest[c.id] || 0) > 0);
  if (entries.length === 0) {
    text(ctx, 'Nothing harvested yet —', x + 12, hy + 20, 10, '#8a7a5a', 'left');
    text(ctx, 'ripe crops sparkle!', x + 12, hy + 34, 10, '#8a7a5a', 'left');
  } else {
    entries.forEach((crop, i) => {
      drawCrop(ctx, crop, 4, x + 24, hy + 22 + i * 22, 0.4);
      text(ctx, `${crop.name} ×${garden.harvest[crop.id]}`, x + 40, hy + 22 + i * 22, 11, '#4a3520', 'left');
    });
  }
  const by = y + 296;
  ctx.fillStyle = garden.over ? '#8a8a8a' : '#3f8fbf';
  roundRect(ctx, x + 8, by, LAYOUT.rightWidth - 16, 34, 8);
  ctx.fill();
  text(ctx, '🌙 END DAY  (Space)', x + LAYOUT.rightWidth / 2, by + 17, 13, '#ffffff', 'center', '800');
  text(ctx, garden.over ? 'Season over!' : 'Sleep & grow a day', x + LAYOUT.rightWidth / 2, by + 52, 10, '#8a7a5a', 'center');
}

export function drawFrame(ctx, garden, hoverBed) {
  ctx.clearRect(0, 0, 1280, 480);
  ctx.fillStyle = '#a8d88a';
  ctx.fillRect(0, 0, 1280, 480);
  drawTopBar(ctx, garden);
  drawSeedPanel(ctx, garden);
  drawGarden(ctx, garden, hoverBed);
  drawToolPanel(ctx, garden);
  // Bottom bar: message + controls.
  ctx.fillStyle = '#3e6b34';
  ctx.fillRect(0, LAYOUT.bottom, 1280, 32);
  text(ctx, garden.message, 14, LAYOUT.bottom + 16, 12, '#fff8d0', 'left');
  text(ctx, '1-6 seeds • Q water • E harvest • R hoe • B buy • Space end day • M mute', 1272, LAYOUT.bottom + 16, 11, '#cfe8a8', 'right');
  if (garden.over) {
    ctx.fillStyle = 'rgba(32,48,26,0.72)';
    ctx.fillRect(0, 0, 1280, 480);
    ctx.fillStyle = '#fff8d0';
    roundRect(ctx, 340, 130, 600, 210, 16);
    ctx.fill();
    text(ctx, garden.won ? '🏆 HARVEST FESTIVAL!' : '🌙 SEASON OVER', 640, 180, 30, '#3e6b34', 'center', '800');
    text(ctx, `You earned ${garden.earned} coins and harvested ${garden.harvestedTotal} crops`, 640, 220, 16, '#4a3520', 'center');
    text(ctx, garden.won ? 'The grove is yours — 600+ coins!' : 'Goal was 600 coins. Press N for a new season.', 640, 248, 14, '#6b5a3e', 'center');
    text(ctx, 'Press N to play again', 640, 300, 13, '#3f8fbf', 'center', '700');
  }
}
