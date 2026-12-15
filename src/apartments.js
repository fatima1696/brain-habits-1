// Richly Textured 2.5D Apartment & Lab Environments (Video 1 Visual Craft)
// Warm tiled bathroom with wainscoting & sunset window, living room with sunset->snow window,
// dark lab interrogation room with overhead spotlight cone, and 8-pip top-right HUD.

import {
  clamp,
  lerp,
  easeOutBack,
  hash11,
  hexToRgba,
  drawRoundedRect,
  resetShadow,
} from './math.js';

export function drawHabitTrackerHUD(ctx, habitNum, localT = 1, label = 'HABIT') {
  if (habitNum < 1 || habitNum > 8) return;
  const enter = easeOutBack(clamp(localT / 0.35, 0, 1), 1.25);

  ctx.save();
  ctx.translate(825, 102);
  ctx.scale(lerp(0.92, 1, enter), lerp(0.92, 1, enter));

  ctx.shadowColor = 'rgba(0,0,0,0.48)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(21, 17, 14, 0.88)';
  drawRoundedRect(ctx, -205, -36, 410, 72, 20);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = 'rgba(246, 196, 83, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f6c453';
  ctx.font = `800 18px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${label} ${habitNum}/8`, -182, 0);

  for (let i = 1; i <= 8; i++) {
    const px = -46 + (i - 1) * 28;
    const isCurrent = i === habitNum;
    const isDone = i < habitNum;
    const pipScale = isCurrent ? lerp(0.6, 1.18, easeOutBack(clamp(localT / 0.4, 0, 1), 1.8)) : 1.0;

    ctx.save();
    ctx.translate(px, 0);
    ctx.scale(pipScale, pipScale);

    if (isCurrent) {
      ctx.shadowColor = '#f6c453';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#f6c453';
      drawRoundedRect(ctx, -9, -11, 18, 22, 6);
      ctx.fill();
      resetShadow(ctx);
    } else if (isDone) {
      ctx.fillStyle = '#84a98c';
      drawRoundedRect(ctx, -7, -8, 14, 16, 5);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      drawRoundedRect(ctx, -6, -7, 12, 14, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawDustMotes(ctx, time, count = 26, area = { x: 100, y: 380, w: 880, h: 1100 }, color = '#ffe599', alpha = 0.6) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = hash11(i * 4.13);
    const sy = hash11(i * 9.37);
    const spd = 0.35 + hash11(i * 6.7) * 0.65;
    const r = 1.6 + hash11(i * 2.9) * 3.0;

    const px = area.x + ((sx * area.w + Math.sin(time * spd + i) * 26 + time * 9 * spd) % area.w);
    const py = area.y + ((sy * area.h - time * 12 * spd + area.h * 8) % area.h);
    const tw = 0.4 + 0.6 * Math.sin(time * (1.7 + spd) + i * 1.9);

    ctx.fillStyle = hexToRgba(color, alpha * 0.55 * tw);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Richly Lit Living Room (Textured Wall, Framed Art, Sofa, Sunset->Snowing Window, Woven Rug).
 */
export function drawLivingRoom(ctx, { time = 0, floorY = 1480, snowAmount = 0, nightMode = false } = {}) {
  ctx.save();

  // Warm wood-paneled / plaster wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, nightMode ? '#141724' : '#2c2017');
  wallGrad.addColorStop(0.55, nightMode ? '#1b1f30' : '#3d2c1e');
  wallGrad.addColorStop(1, nightMode ? '#111420' : '#251a12');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 1080, floorY);

  // Subtle wainscoting chair rail
  ctx.fillStyle = nightMode ? '#1e2336' : '#4d3726';
  ctx.fillRect(0, floorY - 340, 1080, 12);
  ctx.fillStyle = nightMode ? '#121522' : '#281c13';
  ctx.fillRect(0, floorY - 328, 1080, 328);

  // Window with Sunset Cityscape -> Snowing Winter Transition (Habit 3!)
  const wx = 610;
  const wy = 560;
  const ww = 340;
  const wh = 440;

  ctx.fillStyle = '#3b2416';
  drawRoundedRect(ctx, wx - 16, wy - 16, ww + 32, wh + 32, 10);
  ctx.fill();

  const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  if (snowAmount > 0.3) {
    sky.addColorStop(0, '#1e293b');
    sky.addColorStop(0.6, '#475569');
    sky.addColorStop(1, '#94a3b8');
  } else if (nightMode) {
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#312e81');
  } else {
    sky.addColorStop(0, '#3b2d4a');
    sky.addColorStop(0.55, '#9d5c63');
    sky.addColorStop(1, '#f4a261');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);

  // Cityscape silhouettes inside window
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  ctx.fillStyle = snowAmount > 0.3 ? '#1e293b' : '#2a1d28';
  const bldgs = [
    [0, 120, 65], [60, 160, 55], [110, 95, 70], [175, 185, 60], [230, 130, 65], [290, 150, 55],
  ];
  for (const [bx, bh, bw] of bldgs) {
    ctx.fillRect(wx + bx, wy + wh - bh, bw, bh);
  }

  // Falling snow inside window when snowAmount > 0
  if (snowAmount > 0.05) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * snowAmount})`;
    for (let s = 0; s < 32; s++) {
      const sx = wx + ((hash11(s * 7.1) * ww + Math.sin(time * 1.4 + s) * 14 + ww) % ww);
      const sy = wy + ((hash11(s * 3.9) * wh + time * 95 * (0.6 + hash11(s * 2.1))) % wh);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + hash11(s * 5.3) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Window mullions & sheer curtains
  ctx.strokeStyle = '#3b2416';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(235, 220, 200, 0.22)';
  ctx.fillRect(wx - 10, wy - 10, 68, wh + 35);
  ctx.fillRect(wx + ww - 58, wy - 10, 68, wh + 35);

  // Framed Botanical Art on Left Wall
  ctx.fillStyle = '#3d281b';
  drawRoundedRect(ctx, 110, 600, 195, 250, 8);
  ctx.fill();
  ctx.fillStyle = '#eadbc8';
  ctx.fillRect(126, 616, 163, 218);
  ctx.fillStyle = '#5c7c63';
  ctx.beginPath();
  ctx.ellipse(208, 725, 34, 62, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Cozy Sage-Olive Sofa in Background
  const sofaY = floorY - 12;
  ctx.fillStyle = '#4e5d4c';
  drawRoundedRect(ctx, 115, sofaY - 220, 420, 175, 28);
  ctx.fill();
  ctx.fillStyle = '#5f715d';
  drawRoundedRect(ctx, 100, sofaY - 135, 450, 95, 20);
  ctx.fill();
  ctx.fillStyle = '#362115';
  ctx.fillRect(130, sofaY - 40, 16, 40);
  ctx.fillRect(504, sofaY - 40, 16, 40);

  // Floor Lamp with Warm Spotlight Cone
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(575, sofaY);
  ctx.lineTo(575, 690);
  ctx.stroke();
  ctx.fillStyle = '#e6c280';
  ctx.beginPath();
  ctx.moveTo(535, 690);
  ctx.lineTo(615, 690);
  ctx.lineTo(600, 625);
  ctx.lineTo(550, 625);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const cone = ctx.createLinearGradient(575, 690, 575, floorY);
  cone.addColorStop(0, 'rgba(255, 224, 145, 0.28)');
  cone.addColorStop(1, 'rgba(255, 224, 145, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(535, 690);
  ctx.lineTo(615, 690);
  ctx.lineTo(790, floorY);
  ctx.lineTo(360, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Hardwood Floor + Planks
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, 1920);
  floorGrad.addColorStop(0, '#4f3320');
  floorGrad.addColorStop(0.5, '#362114');
  floorGrad.addColorStop(1, '#1a0f08');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, 1080, 1920 - floorY);

  ctx.strokeStyle = 'rgba(20, 10, 4, 0.35)';
  ctx.lineWidth = 2;
  for (let py = floorY + 55; py < 1920; py += 65) {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(1080, py);
    ctx.stroke();
  }

  // Large Woven Circular Rug
  ctx.fillStyle = '#d4c3aa';
  ctx.beginPath();
  ctx.ellipse(540, floorY + 125, 420, 88, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a88b68';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(540, floorY + 125, 370, 74, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawDustMotes(ctx, time, 22, { x: 160, y: 500, w: 760, h: 950 });
  ctx.restore();
}

/**
 * Richly Textured Tiled Bathroom with Sunset Window, Brass Mirror, Vanity & Woven Bathmat.
 */
export function drawBathroomScene(ctx, { time = 0, floorY = 1480, runningWater = false } = {}) {
  ctx.save();

  // Upper warm plaster wall
  const upper = ctx.createLinearGradient(0, 0, 0, floorY - 380);
  upper.addColorStop(0, '#2a2219');
  upper.addColorStop(1, '#3d3124');
  ctx.fillStyle = upper;
  ctx.fillRect(0, 0, 1080, floorY - 380);

  // Lower subway-tile wainscoting
  const tileTop = floorY - 380;
  ctx.fillStyle = '#c8b8a2';
  ctx.fillRect(0, tileTop, 1080, 380);
  ctx.strokeStyle = 'rgba(90, 70, 50, 0.25)';
  ctx.lineWidth = 2;
  for (let ty = tileTop; ty < floorY; ty += 48) {
    ctx.beginPath();
    ctx.moveTo(0, ty);
    ctx.lineTo(1080, ty);
    ctx.stroke();
    const off = ((ty - tileTop) / 48) % 2 === 0 ? 0 : 48;
    for (let tx = off; tx < 1080; tx += 96) {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx, Math.min(floorY, ty + 48));
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#8b6f52';
  ctx.fillRect(0, tileTop - 10, 1080, 14);

  // Small Sunset Window on Left
  ctx.fillStyle = '#efe5d8';
  drawRoundedRect(ctx, 72, 690, 175, 220, 8);
  ctx.fill();
  const winSky = ctx.createLinearGradient(84, 702, 84, 898);
  winSky.addColorStop(0, '#6d597a');
  winSky.addColorStop(0.6, '#e56b6f');
  winSky.addColorStop(1, '#eaac8b');
  ctx.fillStyle = winSky;
  ctx.fillRect(84, 702, 151, 196);

  // Terracotta Towel on Brass Bar (Right)
  ctx.fillStyle = '#b59461';
  ctx.fillRect(890, 795, 115, 8);
  ctx.fillStyle = '#c86d44';
  drawRoundedRect(ctx, 905, 800, 84, 155, 6);
  ctx.fill();

  // Wide Framed Mirror above Vanity
  const mx = 310;
  const my = 650;
  const mw = 480;
  const mh = 340;
  ctx.fillStyle = '#4a3222';
  drawRoundedRect(ctx, mx - 14, my - 14, mw + 28, mh + 28, 12);
  ctx.fill();
  const mg = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  mg.addColorStop(0, '#36322d');
  mg.addColorStop(0.5, '#272320');
  mg.addColorStop(1, '#1c1916');
  ctx.fillStyle = mg;
  ctx.fillRect(mx, my, mw, mh);

  // Vanity Cabinet & Ceramic Sink
  const vy = floorY - 265;
  ctx.fillStyle = '#f5efe6';
  drawRoundedRect(ctx, 320, vy, 460, 265, 10);
  ctx.fill();
  ctx.fillStyle = '#e0d6c6';
  ctx.fillRect(340, vy + 28, 200, 210);
  ctx.fillRect(560, vy + 28, 200, 210);

  // Countertop & Faucet
  ctx.fillStyle = '#faf7f2';
  drawRoundedRect(ctx, 305, vy - 18, 490, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#b59461';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(575, vy - 18);
  ctx.lineTo(575, vy - 78);
  ctx.arc(552, vy - 78, 23, 0, Math.PI, true);
  ctx.stroke();

  if (runningWater) {
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -time * 120;
    ctx.beginPath();
    ctx.moveTo(529, vy - 74);
    ctx.lineTo(529, vy - 18);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Hardwood / Tile Floor + Woven Bathmat
  const fl = ctx.createLinearGradient(0, floorY, 0, 1920);
  fl.addColorStop(0, '#5a3d28');
  fl.addColorStop(1, '#26180e');
  ctx.fillStyle = fl;
  ctx.fillRect(0, floorY, 1080, 1920 - floorY);

  ctx.fillStyle = '#dfd1bc';
  drawRoundedRect(ctx, 290, floorY + 26, 520, 62, 26);
  ctx.fill();
  ctx.strokeStyle = '#b8a48b';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.restore();
}

/**
 * Frosted Tiled Shower Stall + Turning Red->Blue Dial (Habit 2).
 */
export function drawShowerStall(ctx, { time = 0, coldMix = 0 } = {}) {
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, coldMix > 0.4 ? '#182534' : '#3a2d21');
  bg.addColorStop(1, coldMix > 0.4 ? '#0d1520' : '#1b140e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Brick/Subway tile lines
  ctx.strokeStyle = coldMix > 0.4 ? 'rgba(148, 197, 255, 0.1)' : 'rgba(255, 226, 185, 0.08)';
  ctx.lineWidth = 2;
  for (let y = 340; y < 1400; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1080, y);
    ctx.stroke();
  }

  // Rainfall Showerhead
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(540, 350);
  ctx.lineTo(540, 420);
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  drawRoundedRect(ctx, 415, 416, 250, 22, 10);
  ctx.fill();

  // Dynamic Rainfall Streams
  ctx.strokeStyle = coldMix > 0.35 ? 'rgba(125, 211, 252, 0.55)' : 'rgba(253, 230, 178, 0.38)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([24, 24]);
  for (let s = 0; s < 14; s++) {
    const sx = 430 + s * 17;
    ctx.lineDashOffset = -(time * (620 + (s % 4) * 80) + s * 17);
    ctx.beginPath();
    ctx.moveTo(sx, 440);
    ctx.lineTo(sx + (s - 6.5) * 6, 1520);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Temperature Dial on Wall (turns from Red Hot -> Blue Cold!)
  const dx = 825;
  const dy = 860;
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(dx, dy, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Red & Blue arc zones
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(dx, dy, 66, Math.PI * 0.85, Math.PI * 1.45);
  ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(dx, dy, 66, Math.PI * 1.55, Math.PI * 2.15);
  ctx.stroke();

  // Rotating dial pointer
  const ang = lerp(Math.PI * 1.15, Math.PI * 1.85, coldMix);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dx, dy);
  ctx.lineTo(dx + Math.cos(ang) * 52, dy + Math.sin(ang) * 52);
  ctx.stroke();

  ctx.restore();
}

/**
 * Dark Lab Interrogation Room with Overhead Spotlight Cone (Habit 5 Shock Study).
 */
export function drawLabRoom(ctx, { floorY = 1480 } = {}) {
  ctx.save();
  ctx.fillStyle = '#1d1b1a';
  ctx.fillRect(0, 0, 1080, floorY);

  // Metal lab door on left
  ctx.fillStyle = '#2d2b2a';
  drawRoundedRect(ctx, 85, 680, 220, floorY - 680, 6);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.fillRect(145, 760, 100, 140);

  // Concrete floor
  ctx.fillStyle = '#2b2826';
  ctx.fillRect(0, floorY, 1080, 1920 - floorY);

  // Overhead spotlight cone
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const cone = ctx.createLinearGradient(540, 420, 540, floorY);
  cone.addColorStop(0, 'rgba(255, 244, 214, 0.35)');
  cone.addColorStop(1, 'rgba(255, 244, 214, 0.02)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(470, 420);
  ctx.lineTo(610, 420);
  ctx.lineTo(860, floorY);
  ctx.lineTo(220, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function drawCircularTimer(ctx, { x, y, radius = 84, progress = 0.5, labelTop = 'TIMER', valueText = '0:30', color = '#f6c453' }) {
  ctx.save();
  ctx.translate(x, y);

  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = 'rgba(18, 15, 13, 0.9)';
  ctx.beginPath();
  ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, -Math.PI / 2, -Math.PI / 2 + clamp(progress, 0, 1) * Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = `800 15px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(labelTop, 0, -18);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 34px 'JetBrains Mono', monospace`;
  ctx.fillText(valueText, 0, 20);

  ctx.restore();
}
